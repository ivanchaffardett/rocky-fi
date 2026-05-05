"use client";

import { useState } from "react";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import { EmptyState } from "@/components/design-system/primitives/EmptyState";
import { CategoryIcon } from "@/lib/utils/category-icons";
import { Receipt, Trash2, ChevronDown, PiggyBank, Landmark } from "lucide-react";
import type { Expense, Category, Account } from "@/lib/types";

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  accounts?: Account[];
  onDelete: (id: number) => void;
  onAddClick: () => void;
}

function groupByDate(expenses: Expense[]): Record<string, Expense[]> {
  const groups: Record<string, Expense[]> = {};
  for (const expense of expenses) {
    if (!groups[expense.date]) groups[expense.date] = [];
    groups[expense.date].push(expense);
  }
  return groups;
}

function formatGroupDate(dateISO: string): string {
  const date = new Date(dateISO + "T00:00:00");
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const yesterdayISO = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  if (dateISO === todayISO) return "Today";
  if (dateISO === yesterdayISO) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function ExpenseList({ expenses, categories, accounts = [], onDelete, onAddClick }: ExpenseListProps) {
  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const grouped = groupByDate(sorted);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  // Most recent date expanded by default, rest collapsed
  const [expandedDates, setExpandedDates] = useState<Set<string>>(
    () => new Set(sortedDates.slice(0, 1))
  );

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={<Receipt size={40} />}
        title="No expenses yet"
        description="Start tracking your spending by adding your first expense."
        action={{ label: "+ Add expense", onClick: onAddClick }}
      />
    );
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  function toggleDate(date: string) {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      {sortedDates.map((date) => {
        const dayExpenses = grouped[date];
        const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
        const isExpanded = expandedDates.has(date);

        return (
          <div key={date} className="bg-card rounded-2xl shadow-sm overflow-hidden">
            {/* Collapsible header */}
            <button
              type="button"
              onClick={() => toggleDate(date)}
              className="w-full flex items-center justify-between px-5 py-4 bg-[#414188]/[0.04] dark:bg-[#9fabfc]/[0.06] hover:bg-[#414188]/[0.08] dark:hover:bg-[#9fabfc]/[0.10] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-semibold text-foreground">
                  {formatGroupDate(date)}
                </h3>
                <span className="text-base font-semibold bg-[#414188]/10 dark:bg-[#9fabfc]/15 text-[#414188] dark:text-[#9fabfc] px-2 py-0.5 rounded-[5px]">
                  {dayExpenses.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-xs font-medium text-foreground">-</span>
                  <AmountText amount={dayTotal} size="sm" variant="default" />
                </div>
                <ChevronDown
                  size={15}
                  className={`text-muted-foreground transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                />
              </div>
            </button>

            {/* Expense rows */}
            {isExpanded && (
              <div className="border-t border-border divide-y divide-border">
                {dayExpenses.map((expense) => {
                  const category = categoryMap.get(expense.categoryId);
                  const accentColor = category?.color ?? "#94a3b8";

                  return (
                    <div
                      key={expense.id}
                      className="px-4 py-3 flex items-center gap-3 border-l-[2px]"
                      style={{ borderLeftColor: accentColor }}
                    >
                      {/* Category + description */}
                      <div className="flex-1 min-w-0 flex items-start gap-2.5">
                        {/* Icon box */}
                        <span
                          className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: `${category?.color ?? "#94a3b8"}20` }}
                        >
                          {category?.icon
                            ? <CategoryIcon name={category.icon} size={14} color={category?.color ?? "#94a3b8"} />
                            : <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: category?.color ?? "#94a3b8" }} />
                          }
                        </span>
                        {/* Text column */}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {category?.name ?? "Unknown"}
                          </p>
                          {expense.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {expense.description}
                            </p>
                          )}
                          {/* Source / account badges */}
                          {(expense.source === "to-save" || expense.accountId) && (
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              {expense.source === "to-save" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-positive bg-positive/10 rounded-full px-1.5 py-0.5">
                                  <PiggyBank size={10} />
                                  Savings
                                </span>
                              )}
                              {expense.accountId && accountMap.get(expense.accountId) && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">
                                  <Landmark size={10} />
                                  {accountMap.get(expense.accountId)!.name}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Amount + delete */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-xs font-medium text-foreground">-</span>
                          <AmountText amount={expense.amount} size="sm" variant="default" className="!font-normal" />
                        </div>
                        {expense.type === "dynamic" && (
                          <button
                            type="button"
                            onClick={() => onDelete(expense.id!)}
                            className="text-muted-foreground hover:text-negative transition-colors p-1 -mr-1"
                            aria-label="Delete expense"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
