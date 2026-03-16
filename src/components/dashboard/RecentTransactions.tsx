"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import type { Expense, Category } from "@/lib/types";

interface RecentTransactionsProps {
  expenses: Expense[];
  categories: Category[];
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function RecentTransactions({ expenses, categories }: RecentTransactionsProps) {
  const router = useRouter();

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // Show last 5, sorted newest first
  const recent = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [expenses]
  );

  if (recent.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Recent Transactions</h2>
        <button
          type="button"
          onClick={() => router.push("/expenses")}
          className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          See all
        </button>
      </div>

      <div className="space-y-2">
        {recent.map((expense) => {
          const cat = categoryMap.get(expense.categoryId);
          return (
            <div
              key={expense.id}
              className="flex items-center justify-between bg-muted rounded-2xl px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <CategoryBadge
                  name={cat?.name ?? "Unknown"}
                  color={cat?.color}
                  icon={cat?.icon}
                  size="sm"
                />
                <span className="text-xs text-muted-foreground shrink-0">
                  {timeAgo(expense.date)}
                </span>
              </div>
              <AmountText amount={-expense.amount} size="sm" variant="negative" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
