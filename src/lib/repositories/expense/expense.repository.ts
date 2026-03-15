import type { Expense } from "@/lib/types";

export interface IExpenseRepository {
  getAll(): Promise<Expense[]>;
  getByMonth(start: string, end: string): Promise<Expense[]>;
  add(expense: Omit<Expense, "id">): Promise<Expense>;
  update(id: number, expense: Partial<Expense>): Promise<Expense>;
  remove(id: number): Promise<void>;
  removeByCategoryId(categoryId: number): Promise<void>;
}
