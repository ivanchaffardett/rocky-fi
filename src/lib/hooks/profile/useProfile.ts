"use client";

import { useState, useEffect } from "react";
import { profileRepository } from "@/lib/db/profile/profile.repository";
import type { FinancialProfile } from "@/lib/types";

export function useProfile() {
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileRepository.get().then((p) => {
      setProfile(p ?? null);
      setLoading(false);
    });
  }, []);

  async function updateProfile(data: Omit<FinancialProfile, "id">) {
    const saved = await profileRepository.save(data);
    setProfile(saved);
  }

  return { profile, loading, updateProfile };
}
