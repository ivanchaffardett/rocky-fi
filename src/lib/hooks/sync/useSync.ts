"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { pushProfile, pushExpenses, pullFromCloud } from "@/lib/supabase/sync";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import type { User } from "@supabase/supabase-js";

export interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  error: string | null;
  user: User | null;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
}

export function useSync(): SyncState {
  const router = useRouter();
  const { profile } = useProfile();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const syncNow = useCallback(async () => {
    if (isSyncing) return;

    try {
      setIsSyncing(true);
      setError(null);
      const supabase = createClient();

      // Get current user session
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (!currentUser) {
        setUser(null);
        return;
      }

      setUser(currentUser);

      // Push profile if exists
      if (profile) {
        await pushProfile(supabase, currentUser.id, profile);
      }

      // Push expenses
      await pushExpenses(supabase, currentUser.id);

      setLastSyncedAt(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sync failed";
      setError(message);
      console.error("Sync error:", message);
    } finally {
      setIsSyncing(false);
    }
  }, [profile, isSyncing]);

  const signOut = useCallback(async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      setLastSyncedAt(null);
      setError(null);
      router.push("/login");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign out failed";
      setError(message);
    }
  }, [router]);

  // Initialize session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const supabase = createClient();
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      setUser(currentUser);

      // If user just signed in and local IndexedDB is empty, pull from cloud
      if (currentUser && profile === null) {
        try {
          await pullFromCloud(supabase, currentUser.id);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Pull from cloud failed";
          console.error(message);
          setError(message);
        }
      } else if (currentUser) {
        // Regular sync if already have local data
        await syncNow();
      }
    };

    initializeAuth();
  }, []); // Run once on mount

  // Listen for auth state changes
  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (event === "SIGNED_IN" && currentUser) {
        // Trigger sync when user signs in
        await syncNow();
      } else if (event === "SIGNED_OUT") {
        setLastSyncedAt(null);
        setError(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [syncNow]);

  return {
    isSyncing,
    lastSyncedAt,
    error,
    user,
    syncNow,
    signOut,
  };
}
