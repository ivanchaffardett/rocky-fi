import { db } from "@/lib/db/schema";
import type { Income } from "@/lib/types";
import type { IIncomeRepository } from "@/lib/repositories/income/income.repository";

export const incomeRepository: IIncomeRepository = {
  async getAll(): Promise<Income[]> {
    return db.incomes.toArray();
  },

  async getByMonth(start: string, end: string): Promise<Income[]> {
    return db.incomes.where("date").between(start, end, true, true).toArray();
  },

  async add(income: Omit<Income, "id">): Promise<Income> {
    const id = await db.incomes.add(income as Income);
    return { ...income, id };
  },

  async remove(id: number): Promise<void> {
    await db.incomes.delete(id);
  },
};
