import { db } from "@/lib/db/schema";
import type { Category } from "@/lib/types";
import type { IBudgetRepository } from "@/lib/repositories/budget/budget.repository";

export const budgetRepository: IBudgetRepository = {
  async getAll(): Promise<Category[]> {
    return db.categories.filter((c) => !c.deletedAt).toArray();
  },

  async getById(id: number): Promise<Category | undefined> {
    const record = await db.categories.get(id);
    return record && !record.deletedAt ? record : undefined;
  },

  async add(category: Omit<Category, "id">): Promise<Category> {
    const now = new Date().toISOString();
    const withMeta = { ...category, updatedAt: now, synced: false } as Category;
    const id = await db.categories.add(withMeta);
    return { ...withMeta, id };
  },

  async update(id: number, category: Partial<Category>): Promise<Category> {
    const now = new Date().toISOString();
    await db.categories.update(id, { ...category, updatedAt: now, synced: false });
    const updated = await db.categories.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.categories.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },
};
