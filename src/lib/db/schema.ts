import Dexie, { type EntityTable } from "dexie";
import type { Expense } from "@/lib/types/expense";
import type { Category } from "@/lib/types/budget";
import type { FinancialProfile } from "@/lib/types/profile";

const db = new Dexie("rocky-fi") as Dexie & {
  expenses: EntityTable<Expense, "id">;
  categories: EntityTable<Category, "id">;
  profile: EntityTable<FinancialProfile, "id">;
};

db.version(1).stores({
  expenses: "++id, categoryId, date, type, synced",
  categories: "++id, name, type",
  profile: "++id",
});

export { db };
