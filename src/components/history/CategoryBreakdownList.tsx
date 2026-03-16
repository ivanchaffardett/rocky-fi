import { ProgressBar } from "@/components/design-system/primitives/ProgressBar";
import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import { useCurrency } from "@/lib/context/currency.context";
import type { CategorySpending } from "@/lib/utils/calculations";

interface CategoryBreakdownListProps {
  breakdown: CategorySpending[];
}

export function CategoryBreakdownList({ breakdown }: CategoryBreakdownListProps) {
  const { format } = useCurrency();

  if (breakdown.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-4 shadow-sm">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Category breakdown
        </h2>
        <p className="text-sm text-muted-foreground text-center py-4">No data for this cycle.</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm space-y-4">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Category breakdown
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
                  <span className="text-xs text-muted-foreground">/ {format(limit)}</span>
                </div>
              </div>

              <ProgressBar value={usagePercent} />

              {remaining < 0 && (
                <p className="text-xs text-negative">
                  Over by {format(Math.abs(remaining))}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
