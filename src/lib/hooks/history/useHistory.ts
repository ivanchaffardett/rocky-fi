"use client";

import { useState, useEffect, useMemo } from "react";
import { budgetRepository } from "@/lib/db/budget/budget.repository";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import { getPastBillingCycles, formatDateISO } from "@/lib/utils/dates";
import {
  getCategoryBreakdown,
  getTotalSpent,
  getActualSavings,
  getSavingsGoalAmount,
} from "@/lib/utils/calculations";
import type { Expense, Category, FinancialProfile } from "@/lib/types";

export interface CycleTrend {
  shortLabel: string;
  label: string;
  spent: number;
}

const CYCLE_COUNT = 6;

export function useHistory(profile: FinancialProfile | null) {
  const [selectedIndex, setSelectedIndex] = useState(0); // 0 = most recent cycle
  const [allExpenses, setAllExpenses] = useState<Expense[][]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const cycles = useMemo(
    () => (profile ? getPastBillingCycles(profile.billingCutoffDay, CYCLE_COUNT) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile?.billingCutoffDay]
  );

  useEffect(() => {
    if (cycles.length === 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      budgetRepository.getAll(),
      Promise.all(
        cycles.map((c) =>
          expenseRepository.getByMonth(formatDateISO(c.start), formatDateISO(c.end))
        )
      ),
    ]).then(([cats, expenses]) => {
      setCategories(cats);
      setAllExpenses(expenses);
      setLoading(false);
    });
  }, [cycles]);

  const selectedExpenses = allExpenses[selectedIndex] ?? [];
  const breakdown = getCategoryBreakdown(categories, selectedExpenses);
  const totalSpent = getTotalSpent(selectedExpenses);
  const actualSavings = profile ? getActualSavings(profile, selectedExpenses) : 0;
  const savingsGoal = profile ? getSavingsGoalAmount(profile) : 0;

  // Oldest → newest for the trend chart (left to right on chart)
  const trendData: CycleTrend[] = cycles
    .map((cycle, i) => ({
      shortLabel: cycle.shortLabel,
      label: cycle.label,
      spent: getTotalSpent(allExpenses[i] ?? []),
    }))
    .reverse();

  return {
    cycles,
    selectedIndex,
    setSelectedIndex,
    breakdown,
    totalSpent,
    actualSavings,
    savingsGoal,
    trendData,
    loading,
  };
}
