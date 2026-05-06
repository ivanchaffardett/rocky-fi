import type {
  Expense,
  Category,
  FinancialProfile,
  Account,
  ExchangeRate,
  AllocationMode,
} from "@/lib/types";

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

// ── Account & Allocation helpers ──────────────────────────────────

/** Convert an amount using an exchange rate */
export function convertCurrency(amount: number, rate: number): number {
  return amount * rate;
}

/** Find the rate between two currencies (checks both directions) */
export function findRate(
  rates: ExchangeRate[],
  from: string,
  to: string
): number | undefined {
  if (from === to) return 1;
  const direct = rates.find(
    (r) => r.fromCurrency === from && r.toCurrency === to
  );
  if (direct) return direct.rate;
  const reverse = rates.find(
    (r) => r.fromCurrency === to && r.toCurrency === from
  );
  if (reverse && reverse.rate !== 0) return 1 / reverse.rate;
  return undefined;
}

/** Total balance across all accounts converted to a primary currency */
export function getTotalBalanceAcrossAccounts(
  accounts: Account[],
  rates: ExchangeRate[],
  primaryCurrency: string
): number {
  return accounts.reduce((sum, a) => {
    const rate = findRate(rates, a.currency, primaryCurrency);
    return sum + (rate !== undefined ? a.balance * rate : a.balance);
  }, 0);
}

/** Compute allocation amounts from total balance */
export function computeAllocationAmounts(
  totalBalance: number,
  mode: AllocationMode,
  percentage?: number,
  fixedSaveAmount?: number
): { toSave: number; toSpend: number } {
  if (mode === "percentage" && percentage !== undefined) {
    const toSave = Math.round((percentage / 100) * totalBalance * 100) / 100;
    return { toSave, toSpend: totalBalance - toSave };
  }
  const toSave = fixedSaveAmount ?? 0;
  return { toSave, toSpend: totalBalance - toSave };
}

/** Remaining "to spend" after dynamic expenses sourced from "to-spend".
 * Fixed expenses are excluded — they're conceptually paid from monthly Income, not from the To-Spend pool. */
export function getToSpendRemaining(
  toSpendAmount: number,
  expenses: Expense[]
): number {
  const spent = expenses
    .filter((e) => e.type !== "fixed" && (!e.source || e.source === "to-spend"))
    .reduce((sum, e) => sum + e.amount, 0);
  return toSpendAmount - spent;
}

/** Remaining "to save" after dynamic expenses sourced from "to-save".
 * Fixed expenses are excluded — they're conceptually paid from monthly Income, not from the To-Save pool. */
export function getToSaveRemaining(
  toSaveAmount: number,
  expenses: Expense[]
): number {
  const spent = expenses
    .filter((e) => e.type !== "fixed" && e.source === "to-save")
    .reduce((sum, e) => sum + e.amount, 0);
  return toSaveAmount - spent;
}
