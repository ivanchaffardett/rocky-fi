"use client";

import { useState } from "react";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { CategoryCard } from "@/components/budget/CategoryCard";
import { BudgetSetup } from "@/components/budget/BudgetSetup";
import type { Category } from "@/lib/types";

export default function BudgetPage() {
  const { categories, loading, addCategory, updateCategory, removeCategory } =
    useBudget();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | undefined>(undefined);

  const fixedCategories = categories.filter((c) => c.type === "fixed");
  const dynamicCategories = categories.filter((c) => c.type === "dynamic");

  function openCreate() {
    setEditing(undefined);
    setSheetOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setSheetOpen(true);
  }

  function closeSheet() {
    setSheetOpen(false);
    setEditing(undefined);
  }

  async function handleSave(data: Omit<Category, "id">) {
    if (editing?.id !== undefined) {
      await updateCategory(editing.id, data);
    } else {
      await addCategory(data);
    }
    closeSheet();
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
      <header className="bg-card border-b border-border px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Budget</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {categories.length === 0
              ? "No categories yet"
              : `${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-xl hover:bg-primary/90 active:bg-primary/80 transition-colors"
        >
          + Add
        </button>
      </header>

      <div className="px-4 py-6 space-y-8">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-4xl mb-3">📂</p>
            <p className="text-sm font-medium text-foreground">No categories yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">
              Add your first category to start tracking your budget.
            </p>
          </div>
        ) : (
          <>
            {fixedCategories.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Fixed expenses
                </h2>
                {fixedCategories.map((c) => (
                  <CategoryCard
                    key={c.id}
                    category={c}
                    onEdit={openEdit}
                    onDelete={removeCategory}
                  />
                ))}
              </section>
            )}

            {dynamicCategories.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Variable spending
                </h2>
                {dynamicCategories.map((c) => (
                  <CategoryCard
                    key={c.id}
                    category={c}
                    onEdit={openEdit}
                    onDelete={removeCategory}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </div>

      {sheetOpen && (
        <BudgetSetup
          initial={editing}
          onSave={handleSave}
          onCancel={closeSheet}
        />
      )}
    </div>
  );
}
