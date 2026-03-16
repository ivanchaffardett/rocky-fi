"use client";

import { useMemo } from "react";
import { getCategoryBreakdown, getTotalSpent, getSpendableIncome } from "@/lib/utils/calculations";
import type { Category, Expense, FinancialProfile } from "@/lib/types";

export type AlertSeverity = "warning" | "danger";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
}

export function useAlerts(
  profile: FinancialProfile | null,
  categories: Category[],
  expenses: Expense[]
): Alert[] {
  return useMemo(() => {
    if (!profile || categories.length === 0) return [];

    const alerts: Alert[] = [];
    const breakdown = getCategoryBreakdown(categories, expenses);
    const totalSpent = getTotalSpent(expenses);
    const spendable = getSpendableIncome(profile);
    const totalUsage = spendable > 0 ? (totalSpent / spendable) * 100 : 0;

    // Overall budget alerts
    if (totalUsage >= 100) {
      alerts.push({
        id: "total-over",
        severity: "danger",
        title: "Over budget",
        message: `You've exceeded your spendable budget for this cycle.`,
      });
    } else if (totalUsage >= 80) {
      alerts.push({
        id: "total-warning",
        severity: "warning",
        title: "Budget running low",
        message: `You've used ${Math.round(totalUsage)}% of your spendable budget.`,
      });
    }

    // Per-category alerts
    for (const item of breakdown) {
      if (item.usagePercent >= 100) {
        alerts.push({
          id: `cat-over-${item.category.id}`,
          severity: "danger",
          title: `${item.category.icon ?? ""} ${item.category.name} over limit`.trim(),
          message: `Spent $${item.spent.toFixed(2)} of $${item.limit.toFixed(2)} limit.`,
        });
      } else if (item.usagePercent >= 80) {
        alerts.push({
          id: `cat-warn-${item.category.id}`,
          severity: "warning",
          title: `${item.category.icon ?? ""} ${item.category.name} near limit`.trim(),
          message: `${item.usagePercent}% used — $${item.remaining.toFixed(2)} remaining.`,
        });
      }
    }

    return alerts;
  }, [profile, categories, expenses]);
}
