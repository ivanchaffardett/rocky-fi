import Dexie, { type EntityTable } from "dexie";
import type { Expense, Category, FinancialProfile, Income } from "@/lib/types";

const db = new Dexie("rocky-fi") as Dexie & {
  expenses: EntityTable<Expense, "id">;
  categories: EntityTable<Category, "id">;
  profile: EntityTable<FinancialProfile, "id">;
  incomes: EntityTable<Income, "id">;
};

db.version(1).stores({
  expenses: "++id, categoryId, date, type, synced",
  categories: "++id, name, type",
  profile: "++id",
});

db.version(2).stores({
  expenses: "++id, categoryId, date, type, synced",
  categories: "++id, name, type",
  profile: "++id",
  incomes: "++id, date, synced",
});

export { db };
