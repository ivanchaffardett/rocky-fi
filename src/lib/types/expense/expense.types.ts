export type ExpenseType = "fixed" | "dynamic";
export type ExpenseSource = "to-spend" | "to-save";

export interface Expense {
  id?: number;
  categoryId: number;
  amount: number;
  description?: string;
  date: string; // ISO date string
  type: ExpenseType;
  synced?: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  accountId?: number;
  source?: ExpenseSource; // defaults to "to-spend"
}
