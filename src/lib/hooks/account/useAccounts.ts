"use client";

import { useState, useEffect, useCallback } from "react";
import { accountRepository } from "@/lib/db/account/account.repository";
import { accountHistoryRepository } from "@/lib/db/account/account-history.repository";
import type { Account } from "@/lib/types";

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAccounts = useCallback(async () => {
    try {
      const all = await accountRepository.getAll();
      setAccounts(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  async function addAccount(data: Omit<Account, "id">): Promise<Account> {
    const created = await accountRepository.add(data);
    // Log initial balance in history
    await accountHistoryRepository.add({
      accountId: created.id!,
      balance: data.balance,
      date: new Date().toISOString(),
    });
    setAccounts((prev) => [...prev, created]);
    return created;
  }

  async function updateAccount(id: number, data: Partial<Account>): Promise<void> {
    const updated = await accountRepository.update(id, data);
    setAccounts((prev) => prev.map((a) => (a.id === id ? updated : a)));
  }

  async function updateBalance(id: number, newBalance: number): Promise<void> {
    const now = new Date().toISOString();
    const updated = await accountRepository.update(id, {
      balance: newBalance,
      updatedAt: now,
    });
    await accountHistoryRepository.add({
      accountId: id,
      balance: newBalance,
      date: now,
    });
    setAccounts((prev) => prev.map((a) => (a.id === id ? updated : a)));
  }

  async function removeAccount(id: number): Promise<void> {
    await accountRepository.remove(id);
    await accountHistoryRepository.removeByAccountId(id);
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  }

  return {
    accounts,
    loading,
    addAccount,
    updateAccount,
    updateBalance,
    removeAccount,
    reload: loadAccounts,
  };
}
