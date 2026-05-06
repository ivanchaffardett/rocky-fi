import { db } from "@/lib/db/schema";
import type { Expense } from "@/lib/types";
import type { IExpenseRepository } from "@/lib/repositories/expense/expense.repository";

export const expenseRepository: IExpenseRepository = {
  async getAll(): Promise<Expense[]> {
    return db.expenses.filter((e) => !e.deletedAt).toArray();
  },

  async getByMonth(start: string, end: string): Promise<Expense[]> {
    return db.expenses
      .where("date")
      .between(start, end, true, true)
      .filter((e) => !e.deletedAt)
      .toArray();
  },

  async add(expense: Omit<Expense, "id">): Promise<Expense> {
    const now = new Date().toISOString();
    const withMeta = {
      ...expense,
      updatedAt: now,
      createdAt: expense.createdAt ?? now,
      synced: false,
    } as Expense;
    const id = await db.expenses.add(withMeta);
    return { ...withMeta, id };
  },

  async update(id: number, expense: Partial<Expense>): Promise<Expense> {
    const now = new Date().toISOString();
    await db.expenses.update(id, { ...expense, updatedAt: now, synced: false });
    const updated = await db.expenses.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.expenses.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },

  async removeByCategoryId(categoryId: number): Promise<void> {
    const now = new Date().toISOString();
    await db.expenses
      .where("categoryId")
      .equals(categoryId)
      .modify({ deletedAt: now, updatedAt: now, synced: false });
  },
};
