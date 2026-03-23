"use client";

import { useState } from "react";
import { formatDateISO } from "@/lib/utils/dates";
import { CategoryIcon } from "@/lib/utils/category-icons";
import { Landmark, Banknote, CircleDollarSign } from "lucide-react";
import type { Category, Expense, Account, ExpenseSource } from "@/lib/types";

const accountTypeIcons: Record<Account["type"], typeof Landmark> = {
  bank: Landmark,
  cash: Banknote,
  other: CircleDollarSign,
};

interface ExpenseFormProps {
  categories: Category[];
  accounts?: Account[];
  onAdd: (data: Omit<Expense, "id">) => Promise<void>;
  onCancel: () => void;
}

export function ExpenseForm({ categories, accounts = [], onAdd, onCancel }: ExpenseFormProps) {
  const today = formatDateISO(new Date());
  const dynamicCategories = categories.filter((c) => c.type === "dynamic");

  const [categoryId, setCategoryId] = useState<string>(
    dynamicCategories[0]?.id?.toString() ?? ""
  );
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today);
  const [accountId, setAccountId] = useState<string>("none");
  const [source, setSource] = useState<ExpenseSource>("to-spend");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsedAmount = parseFloat(amount);
    if (!categoryId) {
      setError("Please select a category.");
      return;
    }
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    const selectedCategory = categories.find((c) => c.id === parseInt(categoryId));
    if (!selectedCategory) return;

    setSubmitting(true);
    try {
      await onAdd({
        categoryId: parseInt(categoryId),
        amount: parsedAmount,
        description: description.trim() || undefined,
        date,
        type: selectedCategory.type,
        synced: false,
        createdAt: new Date().toISOString(),
        accountId: accountId !== "none" ? parseInt(accountId) : undefined,
        source,
      });
      setAmount("");
      setDescription("");
      setDate(today);
      setAccountId("none");
    } catch {
      setError("Failed to save expense. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-foreground/30" onClick={onCancel} />

      {/* Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl shadow-xl flex flex-col"
        style={{ maxHeight: "85dvh" }}
      >
        <div className="overflow-y-auto p-6 space-y-5 pb-28">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">New expense</h2>
            <button
              type="button"
              onClick={onCancel}
              className="text-muted-foreground text-sm hover:text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                Category
              </label>
              {dynamicCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground bg-muted rounded-xl px-3 py-2.5">
                  No dynamic categories yet. Add one in Budget first.
                </p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-6 px-6 scrollbar-none">
                  {dynamicCategories.map((c) => {
                    const selected = categoryId === c.id!.toString();
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategoryId(c.id!.toString())}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? "border-[#414188] dark:border-[#cdf49d] bg-[#414188]/10 dark:bg-[#cdf49d]/10 text-[#414188] dark:text-[#cdf49d] font-semibold"
                            : "border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        {c.icon
                          ? <CategoryIcon name={c.icon} size={14} color={selected ? undefined : (c.color ?? "#94a3b8")} />
                          : <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color ?? "#94a3b8" }} />
                        }
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                Amount
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
                inputMode="decimal"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                Description <span className="normal-case">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="What was this for?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Date */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Source */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                Source
              </label>
              <div className="flex rounded-xl border border-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSource("to-spend")}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    source === "to-spend"
                      ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  To Spend
                </button>
                <button
                  type="button"
                  onClick={() => setSource("to-save")}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    source === "to-save"
                      ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  From Savings
                </button>
              </div>
            </div>

            {/* Paid from account (optional) */}
            {accounts.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-[5px]">
                  Paid from <span className="normal-case">(optional)</span>
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-6 px-6 scrollbar-none">
                  {/* None chip */}
                  <button
                    type="button"
                    onClick={() => setAccountId("none")}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm whitespace-nowrap shrink-0 transition-colors ${
                      accountId === "none"
                        ? "border-[#414188] dark:border-[#cdf49d] bg-[#414188]/10 dark:bg-[#cdf49d]/10 text-[#414188] dark:text-[#cdf49d] font-semibold"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    None
                  </button>
                  {accounts.map((a) => {
                    const selected = accountId === a.id!.toString();
                    const Icon = accountTypeIcons[a.type];
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setAccountId(a.id!.toString())}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? "border-[#414188] dark:border-[#cdf49d] bg-[#414188]/10 dark:bg-[#cdf49d]/10 text-[#414188] dark:text-[#cdf49d] font-semibold"
                            : "border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        <Icon size={13} />
                        {a.name}
                      </button>
                    );
                  })}
                </div>
                {accountId !== "none" && (
                  <p className="text-xs text-muted-foreground">
                    Balance will be decremented automatically.
                  </p>
                )}
              </div>
            )}

            {error && <p className="text-xs text-negative">{error}</p>}

            <button
              type="submit"
              disabled={submitting || dynamicCategories.length === 0}
              className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Add expense"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
