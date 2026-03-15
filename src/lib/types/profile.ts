export type SavingsGoalType = "fixed" | "percentage";

export interface FinancialProfile {
  id?: number;
  netMonthlyIncome: number;
  savingsGoalType: SavingsGoalType;
  savingsGoalValue: number; // fixed amount or percentage (0–100)
  billingCutoffDay: number; // 1–28
}
