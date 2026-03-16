import { SegmentedBar } from "@/components/design-system/primitives/SegmentedBar";
import { PercentagePill } from "@/components/design-system/primitives/PercentagePill";
import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { EmptyState } from "@/components/design-system/primitives/EmptyState";
import { useCurrency } from "@/lib/context/currency.context";
import { PiggyBank } from "lucide-react";
import type { CategorySpending } from "@/lib/utils/calculations";

interface BudgetOverviewProps {
  breakdown: CategorySpending[];
  onGoToBudget: () => void;
}

export function BudgetOverview({ breakdown, onGoToBudget }: BudgetOverviewProps) {
  const { format } = useCurrency();

  if (breakdown.length === 0) {
    return (
      <EmptyState
        icon={<PiggyBank size={40} />}
        title="No budget categories"
        description="Add categories in Budget to start tracking."
        action={{ label: "Set up Budget", onClick: onGoToBudget }}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Categories</h2>
        <button
          type="button"
          onClick={onGoToBudget}
          className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          See all
        </button>
      </div>

      <div className="space-y-3">
        {breakdown.map(({ category, spent, limit, usagePercent, remaining }) => (
          <div key={category.id} className="bg-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CategoryBadge
                name={category.name}
                color={category.color}
                icon={category.icon}
                size="md"
              />
              <PercentagePill value={usagePercent} />
            </div>

            <SegmentedBar value={usagePercent} segments={24} />

            <div className="flex items-baseline gap-1">
              <span className="text-sm font-medium text-foreground tabular-nums">
                {format(spent)}
              </span>
              <span className="text-xs text-muted-foreground">/ {format(limit)}</span>
            </div>

            {remaining < 0 && (
              <p className="text-xs text-negative">
                Over by {format(Math.abs(remaining))}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
