import { db } from "@/lib/db/schema";
import type { Account } from "@/lib/types";
import type { IAccountRepository } from "@/lib/repositories/account/account.repository";

export const accountRepository: IAccountRepository = {
  async getAll(): Promise<Account[]> {
    return db.accounts.toArray();
  },

  async getById(id: number): Promise<Account | undefined> {
    return db.accounts.get(id);
  },

  async add(account: Omit<Account, "id">): Promise<Account> {
    const id = await db.accounts.add(account as Account);
    return { ...account, id };
  },

  async update(id: number, data: Partial<Account>): Promise<Account> {
    await db.accounts.update(id, data);
    const updated = await db.accounts.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    await db.accounts.delete(id);
  },
};
