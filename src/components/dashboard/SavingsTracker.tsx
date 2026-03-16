import { ProgressBar } from "@/components/design-system/primitives/ProgressBar";
import { AmountText } from "@/components/design-system/primitives/AmountText";
import type { SavingsState } from "@/lib/hooks/dashboard/useSavings";

interface SavingsTrackerProps {
  savings: SavingsState;
}

export function SavingsTracker({ savings }: SavingsTrackerProps) {
  const { goalAmount, actualSavings, progressPercent, isOnTrack, shortfall } = savings;

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Savings goal
        </h2>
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
          of {goalAmount.toLocaleString("en-US", { style: "currency", currency: "USD" })} goal
        </span>
      </div>

      <ProgressBar value={progressPercent} />

      {!isOnTrack && shortfall > 0 && (
        <p className="text-xs text-muted-foreground">
          Spend{" "}
          <span className="text-warning font-medium">
            {shortfall.toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </span>{" "}
          less to reach your goal this cycle.
        </p>
      )}
    </div>
  );
}
