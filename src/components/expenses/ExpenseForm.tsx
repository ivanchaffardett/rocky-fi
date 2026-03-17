"use client";

import { useState } from "react";
import { formatDateISO } from "@/lib/utils/dates";
import { CategoryIcon } from "@/lib/utils/category-icons";
import type { Category, Expense } from "@/lib/types";

interface ExpenseFormProps {
  categories: Category[];
  onAdd: (data: Omit<Expense, "id">) => Promise<void>;
  onCancel: () => void;
}

export function ExpenseForm({ categories, onAdd, onCancel }: ExpenseFormProps) {
  const today = formatDateISO(new Date());
  const dynamicCategories = categories.filter((c) => c.type === "dynamic");

  const [categoryId, setCategoryId] = useState<string>(
    dynamicCategories[0]?.id?.toString() ?? ""
  );
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today);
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
      });
      // Reset form
      setAmount("");
      setDescription("");
      setDate(today);
    } catch {
      setError("Failed to save expense. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition";

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-foreground mb-4">New expense</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Category */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Category
          </label>
          {dynamicCategories.length === 0 ? (
            <p className="text-xs text-muted-foreground bg-muted rounded-xl px-3 py-2.5">
              No dynamic categories yet. Add one in Budget first.
            </p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
              {dynamicCategories.map((c) => {
                const selected = categoryId === c.id!.toString();
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id!.toString())}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border bg-background text-foreground"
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
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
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
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Description <span className="font-normal">(optional)</span>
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
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && <p className="text-xs text-negative">{error}</p>}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-muted text-muted-foreground text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-muted/70 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || dynamicCategories.length === 0}
            className="flex-1 bg-primary text-primary-foreground text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-primary/90 active:bg-primary/80 transition-colors disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Add expense"}
          </button>
        </div>
      </form>
    </div>
  );
}
