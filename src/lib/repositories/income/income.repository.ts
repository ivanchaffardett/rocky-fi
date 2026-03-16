import type { Income } from "@/lib/types";

export interface IIncomeRepository {
  getAll(): Promise<Income[]>;
  getByMonth(start: string, end: string): Promise<Income[]>;
  add(income: Omit<Income, "id">): Promise<Income>;
  remove(id: number): Promise<void>;
}
