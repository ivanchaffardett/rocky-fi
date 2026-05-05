"use client";

import { useMemo } from "react";
import { getSavingsGoalAmount, getBudgetUsagePercent } from "@/lib/utils/calculations";
import type { FinancialProfile } from "@/lib/types";

export interface SavingsState {
  goalAmount: number;
  actualSavings: number;
  progressPercent: number;
  isOnTrack: boolean;
  shortfall: number;
}

export function useSavings(
  profile: FinancialProfile | null,
  actualSaved: number
): SavingsState | null {
  return useMemo(() => {
    if (!profile) return null;

    const goalAmount = getSavingsGoalAmount(profile);
    const progressPercent = getBudgetUsagePercent(actualSaved, goalAmount);
    const isOnTrack = actualSaved >= goalAmount;
    const shortfall = Math.max(0, goalAmount - actualSaved);

    return { goalAmount, actualSavings: actualSaved, progressPercent, isOnTrack, shortfall };
  }, [profile, actualSaved]);
}
