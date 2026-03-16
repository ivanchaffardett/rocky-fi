"use client";

import { useMemo } from "react";
import {
  getSavingsGoalAmount,
  getActualSavings,
  getBudgetUsagePercent,
} from "@/lib/utils/calculations";
import type { Expense, FinancialProfile } from "@/lib/types";

export interface SavingsState {
  goalAmount: number;
  actualSavings: number;
  progressPercent: number;
  isOnTrack: boolean;
  shortfall: number;
}

export function useSavings(
  profile: FinancialProfile | null,
  expenses: Expense[]
): SavingsState | null {
  return useMemo(() => {
    if (!profile) return null;

    const goalAmount = getSavingsGoalAmount(profile);
    const actualSavings = getActualSavings(profile, expenses);
    const progressPercent = getBudgetUsagePercent(actualSavings, goalAmount);
    const isOnTrack = actualSavings >= goalAmount;
    const shortfall = Math.max(0, goalAmount - actualSavings);

    return { goalAmount, actualSavings, progressPercent, isOnTrack, shortfall };
  }, [profile, expenses]);
}
