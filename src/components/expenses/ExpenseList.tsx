"use client";

import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import { EmptyState } from "@/components/design-system/primitives/EmptyState";
import { Receipt } from "lucide-react";
import type { Expense, Category } from "@/lib/types";

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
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
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (dateISO === today.toISOString().split("T")[0]) return "Today";
  if (dateISO === yesterday.toISOString().split("T")[0]) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function ExpenseList({ expenses, categories, onDelete, onAddClick }: ExpenseListProps) {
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

  // Sort by date descending, then group
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const grouped = groupByDate(sorted);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => {
        const dayExpenses = grouped[date];
        const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);

        return (
          <section key={date}>
            {/* Date header */}
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {formatGroupDate(date)}
              </h3>
              <AmountText amount={dayTotal} size="sm" variant="default" />
            </div>

            {/* Expense rows */}
            <div className="space-y-2">
              {dayExpenses.map((expense) => {
                const category = categoryMap.get(expense.categoryId);
                return (
                  <div
                    key={expense.id}
                    className="bg-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm"
                  >
                    {/* Category */}
                    <div className="flex-1 min-w-0">
                      {category ? (
                        <CategoryBadge
                          name={category.name}
                          color={category.color}
                          icon={category.icon}
                          size="sm"
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">Unknown</span>
                      )}
                      {expense.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate pl-5">
                          {expense.description}
                        </p>
                      )}
                    </div>

                    {/* Amount + delete */}
                    <div className="flex items-center gap-3 shrink-0">
                      <AmountText amount={expense.amount} size="sm" />
                      {expense.type === "dynamic" && (
                        <button
                          type="button"
                          onClick={() => onDelete(expense.id!)}
                          className="text-muted-foreground hover:text-negative transition-colors p-1 -mr-1"
                          aria-label="Delete expense"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
