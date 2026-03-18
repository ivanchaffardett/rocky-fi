"use client";

import { useState } from "react";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { CategoryCard } from "@/components/budget/CategoryCard";
import { BudgetSetup } from "@/components/budget/BudgetSetup";
import { EmptyState } from "@/components/design-system/primitives/EmptyState";
import { AmountText } from "@/components/design-system";
import { SegmentedBar } from "@/components/design-system/primitives/SegmentedBar";
import { FolderOpen, ChevronDown } from "lucide-react";
import { getTotalSpent } from "@/lib/utils/calculations";
import type { Category } from "@/lib/types";

type HeroMode = "spent" | "budget";

export default function BudgetPage() {
  const { profile } = useProfile();
  const { categories, loading, addCategory, updateCategory, removeCategory } = useBudget();
  const { expenses } = useExpenses(profile?.billingCutoffDay);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | undefined>(undefined);
  const [heroMode, setHeroMode] = useState<HeroMode>("spent");

  const fixedCategories = categories.filter((c) => c.type === "fixed");
  const dynamicCategories = categories.filter((c) => c.type === "dynamic");

  const totalSpent = getTotalSpent(expenses);
  const totalBudget = categories.reduce((sum, c) => sum + c.limit, 0);
  const budgetUsage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  function toggleHeroMode() {
    setHeroMode((m) => (m === "spent" ? "budget" : "spent"));
  }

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
    <div className="bg-background pb-6">
      {/* Header */}
      <header className="px-5 pt-10 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">Rocky-Fi</p>
          <h1 className="text-2xl font-bold text-foreground mt-0.5">Monthly Budget</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="text-white dark:text-[#1a1a3e] text-sm font-medium px-4 py-2 rounded-xl transition-colors bg-[#414188] dark:bg-[#cdf49d] hover:opacity-90 active:opacity-80"
        >
          + Add
        </button>
      </header>

      <div className="px-5 py-4 space-y-6">
        {/* Hero card */}
        <div className="bg-muted rounded-2xl p-5 space-y-2">
          <button
            type="button"
            onClick={toggleHeroMode}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
          >
            {heroMode === "spent" ? "Your spent" : "Your total budget"}
            <ChevronDown
              size={15}
              className={`transition-transform duration-200 ${heroMode === "budget" ? "rotate-180" : ""}`}
            />
          </button>

          <div className="flex justify-center">
            <AmountText
              amount={heroMode === "spent" ? totalSpent : totalBudget}
              size="xl"
            />
          </div>

          <div className="space-y-2 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Monthly budget used</span>
              <span className="text-sm font-medium text-muted-foreground">{Math.round(budgetUsage)}%</span>
            </div>
            <SegmentedBar value={budgetUsage} variant="primary" />
          </div>
        </div>

        {/* Categories */}
        {categories.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={40} />}
            title="No categories yet"
            description="Add your first category to start tracking your budget."
          />
        ) : (
          <div className="space-y-6">
            {dynamicCategories.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-foreground">Variable spending</h2>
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

            {fixedCategories.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-foreground">Fixed expenses</h2>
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
          </div>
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
