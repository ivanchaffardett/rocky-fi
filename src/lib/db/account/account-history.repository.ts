import { db } from "@/lib/db/schema";
import type { AccountHistory } from "@/lib/types";
import type { IAccountHistoryRepository } from "@/lib/repositories/account/account-history.repository";

export const accountHistoryRepository: IAccountHistoryRepository = {
  async getByAccountId(accountId: number): Promise<AccountHistory[]> {
    return db.accountHistory
      .where("accountId")
      .equals(accountId)
      .sortBy("date");
  },

  async add(entry: Omit<AccountHistory, "id">): Promise<AccountHistory> {
    const id = await db.accountHistory.add(entry as AccountHistory);
    return { ...entry, id };
  },

  async removeByAccountId(accountId: number): Promise<void> {
    await db.accountHistory.where("accountId").equals(accountId).delete();
  },
};
