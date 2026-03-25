"use client";

import { useState } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { AmountText } from "@/components/design-system";
import { getBillingCycleRange } from "@/lib/utils/dates";

import type { Expense } from "@/lib/types";

export default function ExpensesPage() {
  const { profile, loading: profileLoading } = useProfile();
  const { categories, loading: categoriesLoading } = useBudget();
  const { expenses, loading: expensesLoading, addExpense, removeExpense } = useExpenses(
    profile?.billingCutoffDay
  );
  const { accounts, updateBalance } = useAccounts();

  const [showForm, setShowForm] = useState(false);

  const loading = profileLoading || categoriesLoading || expensesLoading;

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const cycleLabel = profile?.billingCutoffDay
    ? (() => {
        const { start, end } = getBillingCycleRange(profile.billingCutoffDay);
        const fmt = (d: Date) =>
          d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return `${fmt(start)} – ${fmt(end)}`;
      })()
    : "Current cycle";

  async function handleAdd(data: Omit<Expense, "id">) {
    await addExpense(data);
    // Auto-decrement account balance when expense is linked to an account
    if (data.accountId) {
      const account = accounts.find((a) => a.id === data.accountId);
      if (account) {
        await updateBalance(account.id!, account.balance - data.amount);
      }
    }
    setShowForm(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="bg-background pb-28">
      {/* Header */}
      <header className="px-5 pt-10 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">Rocky-Fi</p>
          <h1 className="text-2xl font-bold text-foreground mt-0.5">Expenses</h1>
        </div>
      </header>

      <div className="px-5 pt-4 pb-4">
        {/* Hero card — todo dentro del gradiente */}
        <div
          className="rounded-2xl p-5
            bg-[linear-gradient(135deg,#f5d9f7_0%,#cc8fd4_100%)]
            dark:bg-[linear-gradient(135deg,#9C27B0_0%,#2a2a68_100%)]"
        >
          {/* Top row: title + cycle pill */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-base font-semibold text-[#4a1060] dark:text-white">Your spent</p>
            <span className="text-xs font-semibold bg-white/80 dark:bg-white/15 text-[#4a1060] dark:text-white px-2.5 py-1 rounded-full">
              {cycleLabel}
            </span>
          </div>

          {/* Amount */}
          <div className="mb-5">
            <AmountText amount={totalSpent} size="xl" centsClassName="text-[#e9e9e9]" />
          </div>

          {/* Add expense button */}
          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-white/40 dark:bg-white/15 text-[#4a1060] dark:text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-white/50 active:bg-white/30 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#cc8fd4] dark:bg-white/20 flex items-center justify-center text-white dark:text-white text-base leading-none">
                +
              </span>
              Add expense
            </button>
          )}
        </div>
      </div>

      <div className="px-5 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Transactions</h2>

        {/* Inline form */}
        {showForm && (
          <ExpenseForm
            categories={categories}
            accounts={accounts}
            onAdd={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        )}

        {/* Expense list */}
        <ExpenseList
          expenses={expenses}
          categories={categories}
          accounts={accounts}
          onDelete={removeExpense}
          onAddClick={() => setShowForm(true)}
        />
      </div>
    </div>
  );
}
