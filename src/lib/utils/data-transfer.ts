import { db } from "@/lib/db/schema";

/**
 * Exports all local IndexedDB data as a JSON file download.
 */
export async function exportData(): Promise<void> {
  const [
    profile,
    expenses,
    categories,
    accounts,
    accountHistory,
    incomes,
    allocation,
    savingsBuckets,
    exchangeRates,
  ] = await Promise.all([
    db.profile.toArray(),
    db.expenses.toArray(),
    db.categories.toArray(),
    db.accounts.toArray(),
    db.accountHistory.toArray(),
    db.incomes.toArray(),
    db.allocation.toArray(),
    db.savingsBuckets.toArray(),
    db.exchangeRates.toArray(),
  ]);

  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      expenses,
      categories,
      accounts,
      accountHistory,
      incomes,
      allocation,
      savingsBuckets,
      exchangeRates,
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rocky-fi-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Imports data from a Rocky-Fi backup JSON file into IndexedDB.
 * Clears existing data first.
 */
export async function importData(file: File): Promise<void> {
  const text = await file.text();
  const payload = JSON.parse(text);

  if (payload.version !== 1 || !payload.data) {
    throw new Error("Invalid backup file format.");
  }

  const { data } = payload;

  // Clear all tables first
  await Promise.all([
    db.profile.clear(),
    db.expenses.clear(),
    db.categories.clear(),
    db.accounts.clear(),
    db.accountHistory.clear(),
    db.incomes.clear(),
    db.allocation.clear(),
    db.savingsBuckets.clear(),
    db.exchangeRates.clear(),
  ]);

  // Re-insert all data
  if (data.profile?.length)         await db.profile.bulkAdd(data.profile);
  if (data.expenses?.length)        await db.expenses.bulkAdd(data.expenses);
  if (data.categories?.length)      await db.categories.bulkAdd(data.categories);
  if (data.accounts?.length)        await db.accounts.bulkAdd(data.accounts);
  if (data.accountHistory?.length)  await db.accountHistory.bulkAdd(data.accountHistory);
  if (data.incomes?.length)         await db.incomes.bulkAdd(data.incomes);
  if (data.allocation?.length)      await db.allocation.bulkAdd(data.allocation);
  if (data.savingsBuckets?.length)  await db.savingsBuckets.bulkAdd(data.savingsBuckets);
  if (data.exchangeRates?.length)   await db.exchangeRates.bulkAdd(data.exchangeRates);
}
