"use client";

import { useState, useEffect } from "react";
import { getProfile, saveProfile } from "@/lib/db/profile";
import type { FinancialProfile } from "@/lib/types/profile";

export function useProfile() {
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p ?? null);
      setLoading(false);
    });
  }, []);

  async function updateProfile(data: Omit<FinancialProfile, "id">) {
    const saved = await saveProfile(data);
    setProfile(saved);
  }

  return { profile, loading, updateProfile };
}
