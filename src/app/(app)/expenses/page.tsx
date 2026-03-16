"use client";

import { useState } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useBudget } from "@/lib/hooks/budget/useBudget";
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
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Expenses</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{cycleLabel}</p>
        </div>
        <div className="flex items-center gap-3">
          <AmountText amount={totalSpent} size="lg" />
          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-xl hover:bg-primary/90 active:bg-primary/80 transition-colors"
            >
              + Add
            </button>
          )}
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Inline form */}
        {showForm && (
          <ExpenseForm
            categories={categories}
            onAdd={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        )}

        {/* Expense list */}
        <ExpenseList
          expenses={expenses}
          categories={categories}
          onDelete={removeExpense}
          onAddClick={() => setShowForm(true)}
        />
      </div>
    </div>
  );
}
