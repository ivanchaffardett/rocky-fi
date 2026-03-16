import { db } from "@/lib/db/schema";
import type { Category } from "@/lib/types";
import type { IBudgetRepository } from "@/lib/repositories/budget/budget.repository";

export const budgetRepository: IBudgetRepository = {
  async getAll(): Promise<Category[]> {
    return db.categories.toArray();
  },

  async getById(id: number): Promise<Category | undefined> {
    return db.categories.get(id);
  },

  async add(category: Omit<Category, "id">): Promise<Category> {
    const id = await db.categories.add(category as Category);
    return { ...category, id };
  },

  async update(id: number, category: Partial<Category>): Promise<Category> {
    await db.categories.update(id, category);
    const updated = await db.categories.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    await db.categories.delete(id);
  },
};
