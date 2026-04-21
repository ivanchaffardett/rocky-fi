"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { pushAll, pullFromCloud } from "@/lib/supabase/sync";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import type { User } from "@supabase/supabase-js";

const SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const SYNC_TIMEOUT_MS = 60 * 1000; // 60 seconds

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Sync timed out")), ms)
    ),
  ]);
}

export interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  error: string | null;
  user: User | null;
  syncNow: () => Promise<void>;
  signOut: () => void;
}

export function useSync(): SyncState {
  const { profile, loading: profileLoading } = useProfile();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  // Refs to break dependency-driven re-creation loops
  const isSyncingRef = useRef(false);
  const isSigningOutRef = useRef(false);
  const profileRef = useRef(profile);

  // Keep profileRef current without causing callback recreation
  profileRef.current = profile;

  // Stable syncNow — pushes local changes then pulls cloud changes
  const syncNow = useCallback(async () => {
    if (isSyncingRef.current || isSigningOutRef.current) return;

    try {
      isSyncingRef.current = true;
      setIsSyncing(true);
      setError(null);

      await withTimeout(
        (async () => {
          const supabase = createClient();

          const {
            data: { user: currentUser },
          } = await supabase.auth.getUser();

          if (!currentUser || isSigningOutRef.current) {
            setUser(null);
            return;
          }

          setUser(currentUser);

          // Push local changes to cloud, then pull cloud changes (two-way sync)
          if (!isSigningOutRef.current) {
            await pushAll(supabase, currentUser.id, profileRef.current);
          }
          if (!isSigningOutRef.current) {
            await pullFromCloud(supabase, currentUser.id);
          }

          if (!isSigningOutRef.current) {
            setLastSyncedAt(new Date());
          }
        })(),
        SYNC_TIMEOUT_MS
      );
    } catch (err) {
      if (!isSigningOutRef.current) {
        const message = err instanceof Error ? err.message : "Sync failed";
        setError(message);
        console.error("Sync error:", message);
      }
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, []); // Stable — reads profile from ref

  const signOut = useCallback(() => {
    // Stop any in-progress sync immediately
    isSigningOutRef.current = true;
    isSyncingRef.current = false;
    setIsSyncing(false);

    // Hard navigation to server-side signout — always works,
    // no async calls that can hang, full page reload clears all state
    window.location.href = "/api/auth/signout";
  }, []);

  // Initialize: wait for profile to finish loading before deciding push vs pull
  useEffect(() => {
    if (profileLoading) return; // Wait until Dexie resolves

    const initializeAuth = async () => {
      const supabase = createClient();
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      setUser(currentUser);

      if (!currentUser) return;

      if (profile === null) {
        // IndexedDB has no profile → new device, try pulling from cloud
        try {
          await pullFromCloud(supabase, currentUser.id);
          // Only reload if data was actually pulled
          const { profileRepository } = await import("@/lib/db/profile/profile.repository");
          const pulled = await profileRepository.get();
          if (pulled) {
            window.location.reload();
            return;
          }
          // No data in cloud either → user starts fresh
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Pull from cloud failed";
          console.error(message);
          setError(message);
        }
      } else {
        // Has local data → full two-way sync
        await syncNow();
      }
    };

    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoading]);

  // Auto-sync when profile or expenses change and user is signed in
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (profileLoading) return;
    // Skip the first load (handled by initializeAuth)
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      return;
    }
    // Profile changed after initial load → auto-push to cloud
    if (profile && user) {
      syncNow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  // Listen for auth state changes — subscribe once, never re-subscribe
  // Note: initial sync is handled by initializeAuth above, so we only
  // update user state here (no duplicate syncNow on SIGNED_IN).
  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (isSigningOutRef.current) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (event === "SIGNED_OUT") {
        setLastSyncedAt(null);
        setError(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic sync every 5 minutes when user is signed in
  useEffect(() => {
    const interval = setInterval(() => {
      if (user && !isSyncingRef.current && !isSigningOutRef.current) {
        syncNow();
      }
    }, SYNC_INTERVAL_MS);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Sync when tab becomes visible again (e.g. switching back from another tab/app)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        user &&
        !isSyncingRef.current &&
        !isSigningOutRef.current
      ) {
        syncNow();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return {
    isSyncing,
    lastSyncedAt,
    error,
    user,
    syncNow,
    signOut,
  };
}
