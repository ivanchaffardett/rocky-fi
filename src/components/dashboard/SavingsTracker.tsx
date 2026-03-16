import { SegmentedBar } from "@/components/design-system/primitives/SegmentedBar";
import { PercentagePill } from "@/components/design-system/primitives/PercentagePill";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import { useCurrency } from "@/lib/context/currency.context";
import type { SavingsState } from "@/lib/hooks/dashboard/useSavings";

interface SavingsTrackerProps {
  savings: SavingsState;
}

export function SavingsTracker({ savings }: SavingsTrackerProps) {
  const { format } = useCurrency();
  const { goalAmount, actualSavings, progressPercent, isOnTrack, shortfall } = savings;

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Savings goal</h2>
        <span
          className={`text-xs font-medium rounded-full px-2.5 py-0.5 ${
            isOnTrack
              ? "bg-positive-subtle text-positive"
              : "bg-warning-subtle text-warning"
          }`}
        >
          {isOnTrack ? "On track" : "Behind"}
        </span>
      </div>

      <div className="flex items-baseline gap-1.5">
        <AmountText amount={actualSavings} size="lg" variant={isOnTrack ? "positive" : "warning"} />
        <span className="text-xs text-muted-foreground">
          of {format(goalAmount)} goal
        </span>
      </div>

      <div className="flex items-center gap-2">
        <SegmentedBar value={progressPercent} variant="positive" segments={24} className="flex-1" />
        <PercentagePill value={progressPercent} />
      </div>

      {!isOnTrack && shortfall > 0 && (
        <p className="text-xs text-muted-foreground">
          Spend{" "}
          <span className="text-warning font-medium">{format(shortfall)}</span>{" "}
          less to reach your goal this cycle.
        </p>
      )}
    </div>
  );
}
