import { SegmentedBar } from "@/components/design-system/primitives/SegmentedBar";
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
      <div className="bg-muted rounded-2xl p-4">
        <p className="text-sm text-muted-foreground text-center py-4">No data for this cycle.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {breakdown.map(({ category, spent, limit, usagePercent, remaining }) => {
        const variant =
          usagePercent >= 100 ? "negative" : usagePercent >= 75 ? "warning" : "primary";

        return (
          <div key={category.id} className="bg-muted rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CategoryBadge
                name={category.name}
                color={category.color}
                icon={category.icon}
                size="sm"
              />
              <div className="flex items-baseline gap-1 shrink-0">
                <AmountText amount={spent} size="sm" variant="default" />
                <span className="text-xs text-muted-foreground">/ {format(limit)}</span>
              </div>
            </div>

            <SegmentedBar value={usagePercent} variant={variant} segments={30} className="h-6" />

            {remaining < 0 && (
              <p className="text-xs text-negative">
                Over by {format(Math.abs(remaining))}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
