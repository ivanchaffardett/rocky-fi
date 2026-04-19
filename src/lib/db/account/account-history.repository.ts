import { db } from "@/lib/db/schema";
import type { AccountHistory } from "@/lib/types";
import type { IAccountHistoryRepository } from "@/lib/repositories/account/account-history.repository";

export const accountHistoryRepository: IAccountHistoryRepository = {
  async getByAccountId(accountId: number): Promise<AccountHistory[]> {
    return db.accountHistory
      .where("accountId")
      .equals(accountId)
      .filter((h) => !h.deletedAt)
      .sortBy("date");
  },

  async add(entry: Omit<AccountHistory, "id">): Promise<AccountHistory> {
    const now = new Date().toISOString();
    const withMeta = { ...entry, updatedAt: now, synced: false } as AccountHistory;
    const id = await db.accountHistory.add(withMeta);
    return { ...withMeta, id };
  },

  async removeByAccountId(accountId: number): Promise<void> {
    const now = new Date().toISOString();
    await db.accountHistory
      .where("accountId")
      .equals(accountId)
      .modify({ deletedAt: now, updatedAt: now, synced: false });
  },
};
