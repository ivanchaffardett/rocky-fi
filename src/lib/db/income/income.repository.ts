import { db } from "@/lib/db/schema";
import type { Income } from "@/lib/types";
import type { IIncomeRepository } from "@/lib/repositories/income/income.repository";

export const incomeRepository: IIncomeRepository = {
  async getAll(): Promise<Income[]> {
    return db.incomes.filter((i) => !i.deletedAt).toArray();
  },

  async getByMonth(start: string, end: string): Promise<Income[]> {
    return db.incomes
      .where("date")
      .between(start, end, true, true)
      .filter((i) => !i.deletedAt)
      .toArray();
  },

  async add(income: Omit<Income, "id">): Promise<Income> {
    const now = new Date().toISOString();
    const withMeta = {
      ...income,
      updatedAt: now,
      createdAt: income.createdAt ?? now,
      synced: false,
    } as Income;
    const id = await db.incomes.add(withMeta);
    return { ...withMeta, id };
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.incomes.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },
};
