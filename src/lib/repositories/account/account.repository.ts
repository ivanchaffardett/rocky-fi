import type { Account } from "@/lib/types";

export interface IAccountRepository {
  getAll(): Promise<Account[]>;
  getById(id: number): Promise<Account | undefined>;
  add(account: Omit<Account, "id">): Promise<Account>;
  update(id: number, data: Partial<Account>): Promise<Account>;
  remove(id: number): Promise<void>;
}
