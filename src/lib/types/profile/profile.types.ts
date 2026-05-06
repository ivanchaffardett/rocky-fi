export type SavingsGoalType = "fixed" | "percentage";
export type Currency = "USD" | "EUR";

export interface FinancialProfile {
  id?: number;
  name?: string;
  netMonthlyIncome: number;
  savingsGoalType: SavingsGoalType;
  savingsGoalValue: number; // fixed amount or percentage (0–100)
  billingCutoffDay: number; // 1–28
  currency: Currency;
  updatedAt?: string;
}
