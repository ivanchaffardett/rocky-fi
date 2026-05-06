import { db } from "@/lib/db/schema";
import type { Account } from "@/lib/types";
import type { IAccountRepository } from "@/lib/repositories/account/account.repository";

export const accountRepository: IAccountRepository = {
  async getAll(): Promise<Account[]> {
    return db.accounts.filter((a) => !a.deletedAt).toArray();
  },

  async getById(id: number): Promise<Account | undefined> {
    const record = await db.accounts.get(id);
    return record && !record.deletedAt ? record : undefined;
  },

  async add(account: Omit<Account, "id">): Promise<Account> {
    const now = new Date().toISOString();
    const withMeta = {
      ...account,
      updatedAt: now,
      synced: false,
    } as Account;
    const id = await db.accounts.add(withMeta);
    return { ...withMeta, id };
  },

  async update(id: number, data: Partial<Account>): Promise<Account> {
    const now = new Date().toISOString();
    await db.accounts.update(id, { ...data, updatedAt: now, synced: false });
    const updated = await db.accounts.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.accounts.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },
};
