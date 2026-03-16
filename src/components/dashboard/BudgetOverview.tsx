import { ProgressBar } from "@/components/design-system/primitives/ProgressBar";
import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import { EmptyState } from "@/components/design-system/primitives/EmptyState";
import type { CategorySpending } from "@/lib/utils/calculations";

interface BudgetOverviewProps {
  breakdown: CategorySpending[];
  onGoToBudget: () => void;
}

export function BudgetOverview({ breakdown, onGoToBudget }: BudgetOverviewProps) {
  if (breakdown.length === 0) {
    return (
      <EmptyState
        icon="💰"
        title="No budget categories"
        description="Add categories in Budget to start tracking."
        action={{ label: "Set up Budget", onClick: onGoToBudget }}
      />
    );
  }

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm space-y-4">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Budget overview
      </h2>

      <div className="space-y-4">
        {breakdown.map(({ category, spent, limit, usagePercent, remaining }) => {
          const variant =
            usagePercent >= 100 ? "negative" : usagePercent >= 80 ? "warning" : "positive";

          return (
            <div key={category.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CategoryBadge
                  name={category.name}
                  color={category.color}
                  icon={category.icon}
                  size="sm"
                />
                <div className="flex items-baseline gap-1 shrink-0">
                  <AmountText amount={spent} size="sm" variant={variant} />
                  <span className="text-xs text-muted-foreground">
                    / {limit.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                  </span>
                </div>
              </div>

              <ProgressBar value={usagePercent} />

              {remaining < 0 && (
                <p className="text-xs text-negative">
                  Over by {Math.abs(remaining).toLocaleString("en-US", { style: "currency", currency: "USD" })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
