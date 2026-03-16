"use client";

import { useMemo } from "react";
import { useCurrency } from "@/lib/context/currency.context";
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
  const { format } = useCurrency();

  return useMemo(() => {
    if (!profile || categories.length === 0) return [];

    const alerts: Alert[] = [];
    const breakdown = getCategoryBreakdown(categories, expenses);
    const totalSpent = getTotalSpent(expenses);
    const spendable = getSpendableIncome(profile);
    const totalUsage = spendable > 0 ? (totalSpent / spendable) * 100 : 0;

    // Overall budget alert — only fire when strictly over (at 100% savings goal is still intact)
    if (totalUsage > 100) {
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
      const name = `${item.category.icon ?? ""} ${item.category.name}`.trim();
      const isFixed = item.category.type === "fixed";

      if (item.usagePercent > 100) {
        // Both fixed and dynamic: alert only when strictly over the limit
        alerts.push({
          id: `cat-over-${item.category.id}`,
          severity: "danger",
          title: `${name} over limit`,
          message: `Spent ${format(item.spent)} of ${format(item.limit)} limit.`,
        });
      } else if (!isFixed && item.usagePercent >= 80) {
        // Dynamic only: warn when approaching the limit (but not at exactly 100%)
        alerts.push({
          id: `cat-warn-${item.category.id}`,
          severity: "warning",
          title: `${name} near limit`,
          message: `${item.usagePercent}% used — ${format(item.remaining)} remaining.`,
        });
      }
    }

    return alerts;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, categories, expenses, format]);
}
