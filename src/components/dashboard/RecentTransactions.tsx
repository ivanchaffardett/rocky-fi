"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CategoryIcon } from "@/lib/utils/category-icons";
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
        <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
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
                {/* Icon circle only */}
                <span
                  className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-base"
                  style={{ backgroundColor: `${cat?.color ?? "#94a3b8"}20` }}
                >
                  {cat?.icon
                    ? <CategoryIcon name={cat.icon} size={16} color={cat.color ?? "#94a3b8"} />
                    : <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat?.color ?? "#94a3b8" }} />
                  }
                </span>
                {/* Name + time stacked */}
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-foreground truncate">
                    {cat?.name ?? "Unknown"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {timeAgo(expense.date)}
                  </span>
                </div>
              </div>
              <span className="text-sm font-semibold text-foreground tabular-nums shrink-0">
                -${expense.amount.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
