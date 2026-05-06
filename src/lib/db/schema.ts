import Dexie, { type EntityTable } from "dexie";
import type {
  Expense,
  Category,
  FinancialProfile,
  Income,
  Account,
  AccountHistory,
  Allocation,
  SavingsBucket,
  ExchangeRate,
} from "@/lib/types";

const db = new Dexie("rocky-fi") as Dexie & {
  expenses: EntityTable<Expense, "id">;
  categories: EntityTable<Category, "id">;
  profile: EntityTable<FinancialProfile, "id">;
  incomes: EntityTable<Income, "id">;
  accounts: EntityTable<Account, "id">;
  accountHistory: EntityTable<AccountHistory, "id">;
  allocation: EntityTable<Allocation, "id">;
  savingsBuckets: EntityTable<SavingsBucket, "id">;
  exchangeRates: EntityTable<ExchangeRate, "id">;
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

db.version(3).stores({
  expenses: "++id, categoryId, date, type, synced, accountId, source",
  categories: "++id, name, type",
  profile: "++id",
  incomes: "++id, date, synced",
  accounts: "++id, name, type, currency, synced",
  accountHistory: "++id, accountId, date",
  allocation: "++id",
  savingsBuckets: "++id, name",
  exchangeRates: "++id, [fromCurrency+toCurrency]",
});

db.version(4).stores({
  expenses: "++id, categoryId, date, type, synced, accountId, source, deletedAt",
  categories: "++id, name, type, synced, deletedAt",
  profile: "++id",
  incomes: "++id, date, synced, deletedAt",
  accounts: "++id, name, type, currency, synced, deletedAt",
  accountHistory: "++id, accountId, date, deletedAt",
  allocation: "++id",
  savingsBuckets: "++id, name, synced, deletedAt",
  exchangeRates: "++id, [fromCurrency+toCurrency], synced, deletedAt",
});

export { db };
