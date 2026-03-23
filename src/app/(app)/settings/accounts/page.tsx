"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { AccountCard } from "@/components/accounts/AccountCard";
import { AccountForm } from "@/components/accounts/AccountForm";
import { BalanceUpdateSheet } from "@/components/accounts/BalanceUpdateSheet";
import { EmptyState } from "@/components/design-system";
import { ArrowLeft, Plus, Landmark } from "lucide-react";
import type { Account } from "@/lib/types";

export default function AccountManagementPage() {
  const router = useRouter();
  const { accounts, loading, addAccount, updateAccount, updateBalance, removeAccount } = useAccounts();

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [balanceAccount, setBalanceAccount] = useState<Account | null>(null);

  async function handleSave(data: Omit<Account, "id">) {
    if (editingAccount) {
      await updateAccount(editingAccount.id!, data);
    } else {
      await addAccount(data);
    }
    setShowForm(false);
    setEditingAccount(null);
  }

  async function handleUpdateBalance(id: number, newBalance: number) {
    await updateBalance(id, newBalance);
    setBalanceAccount(null);
  }

  async function handleDelete(id: number) {
    await removeAccount(id);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="bg-background pb-6">
      {/* Gradient header */}
      <div className="bg-[linear-gradient(179deg,#cdf49d_0%,#ffffff_100%)] dark:bg-[linear-gradient(160deg,#1a2e12_0%,#1e1d3a_100%)]">
        <header className="px-5 pt-10 pb-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-white/60 dark:bg-white/10 flex items-center justify-center transition-colors hover:bg-white/80 dark:hover:bg-white/20"
            >
              <ArrowLeft size={20} className="text-[#414188] dark:text-[#cdf49d]" />
            </button>
            <div>
              <p className="text-xs font-medium text-[#414188]/60 dark:text-[#cdf49d]">
                Settings
              </p>
              <h1 className="text-2xl font-bold text-[#414188] dark:text-white mt-0.5">
                Accounts
              </h1>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingAccount(null);
              setShowForm(true);
            }}
            className="w-10 h-10 rounded-full bg-[#414188] dark:bg-[#cdf49d] flex items-center justify-center shadow-md transition-transform hover:scale-105"
          >
            <Plus size={20} className="text-white dark:text-[#1a1a3e]" />
          </button>
        </header>
      </div>

      {/* Content card */}
      <div className="bg-background rounded-t-[3rem] -mt-8 relative z-10 shadow-[0_-8px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)] px-5 pt-8 pb-6">
        {accounts.length === 0 ? (
          <EmptyState
            icon={<Landmark size={40} className="text-muted-foreground" />}
            title="No accounts yet"
            description="Add your bank accounts and cash to start tracking balances."
            action={{ label: "Add Account", onClick: () => setShowForm(true) }}
          />
        ) : (
          <div className="space-y-3">
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onEdit={(a) => {
                  setEditingAccount(a);
                  setShowForm(true);
                }}
                onUpdateBalance={(a) => setBalanceAccount(a)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Account form bottom sheet */}
      {showForm && (
        <AccountForm
          account={editingAccount}
          onSave={handleSave}
          onClose={() => {
            setShowForm(false);
            setEditingAccount(null);
          }}
        />
      )}

      {/* Balance update bottom sheet */}
      {balanceAccount && (
        <BalanceUpdateSheet
          account={balanceAccount}
          onSave={handleUpdateBalance}
          onClose={() => setBalanceAccount(null)}
        />
      )}
    </div>
  );
}
