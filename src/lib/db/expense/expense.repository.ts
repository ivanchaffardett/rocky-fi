import { db } from "@/lib/db/schema";
import type { Expense } from "@/lib/types";
import type { IExpenseRepository } from "@/lib/repositories/expense/expense.repository";

export const expenseRepository: IExpenseRepository = {
  async getAll(): Promise<Expense[]> {
    return db.expenses.toArray();
  },

  async getByMonth(start: string, end: string): Promise<Expense[]> {
    return db.expenses.where("date").between(start, end, true, true).toArray();
  },

  async add(expense: Omit<Expense, "id">): Promise<Expense> {
    const id = await db.expenses.add(expense as Expense);
    return { ...expense, id };
  },

  async update(id: number, expense: Partial<Expense>): Promise<Expense> {
    await db.expenses.update(id, expense);
    const updated = await db.expenses.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    await db.expenses.delete(id);
  },

  async removeByCategoryId(categoryId: number): Promise<void> {
    await db.expenses.where("categoryId").equals(categoryId).delete();
  },
};
