import type { Category } from "@/lib/types";

export interface IBudgetRepository {
  getAll(): Promise<Category[]>;
  getById(id: number): Promise<Category | undefined>;
  add(category: Omit<Category, "id">): Promise<Category>;
  update(id: number, category: Partial<Category>): Promise<Category>;
  remove(id: number): Promise<void>;
}
