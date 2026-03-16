import type { Expense, Category, FinancialProfile } from "@/lib/types";

/** Total amount spent across a list of expenses */
export function getTotalSpent(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

/** Amount spent for a specific category */
export function getCategorySpent(expenses: Expense[], categoryId: number): number {
  return expenses
    .filter((e) => e.categoryId === categoryId)
    .reduce((sum, e) => sum + e.amount, 0);
}

/** 0–100+ usage percentage for a category */
export function getBudgetUsagePercent(spent: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.round((spent / limit) * 100);
}

/** Savings goal in absolute amount */
export function getSavingsGoalAmount(profile: FinancialProfile): number {
  if (profile.savingsGoalType === "fixed") {
    return profile.savingsGoalValue;
  }
  return (profile.savingsGoalValue / 100) * profile.netMonthlyIncome;
}

/** Maximum amount available for spending after reserving savings */
export function getSpendableIncome(profile: FinancialProfile): number {
  return profile.netMonthlyIncome - getSavingsGoalAmount(profile);
}

/** Amount actually saved = income minus total spent (floored at 0) */
export function getActualSavings(profile: FinancialProfile, expenses: Expense[]): number {
  const spent = getTotalSpent(expenses);
  return Math.max(0, profile.netMonthlyIncome - spent);
}

/** Per-category spending summary, sorted by usage % descending */
export interface CategorySpending {
  category: Category;
  spent: number;
  limit: number;
  usagePercent: number;
  remaining: number;
}

export function getCategoryBreakdown(
  categories: Category[],
  expenses: Expense[]
): CategorySpending[] {
  return categories
    .map((c) => {
      const spent = getCategorySpent(expenses, c.id!);
      const usagePercent = getBudgetUsagePercent(spent, c.limit);
      return {
        category: c,
        spent,
        limit: c.limit,
        usagePercent,
        remaining: c.limit - spent,
      };
    })
    .sort((a, b) => b.usagePercent - a.usagePercent);
}
