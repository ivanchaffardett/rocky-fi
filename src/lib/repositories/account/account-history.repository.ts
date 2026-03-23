import type { AccountHistory } from "@/lib/types";

export interface IAccountHistoryRepository {
  getByAccountId(accountId: number): Promise<AccountHistory[]>;
  add(entry: Omit<AccountHistory, "id">): Promise<AccountHistory>;
  removeByAccountId(accountId: number): Promise<void>;
}
