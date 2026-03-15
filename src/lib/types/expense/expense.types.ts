export type ExpenseType = "fixed" | "dynamic";

export interface Expense {
  id?: number;
  categoryId: number;
  amount: number;
  description?: string;
  date: string; // ISO date string
  type: ExpenseType;
  synced?: boolean;
  createdAt?: string;
}
