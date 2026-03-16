import { AmountText } from "@/components/design-system/primitives/AmountText";

interface MonthSummaryProps {
  totalSpent: number;
  actualSavings: number;
  savingsGoal: number;
}

export function MonthSummary({ totalSpent, actualSavings, savingsGoal }: MonthSummaryProps) {
  const isOnTrack = actualSavings >= savingsGoal;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-card rounded-2xl p-3 shadow-sm space-y-1">
        <p className="text-xs text-muted-foreground">Spent</p>
        <AmountText amount={totalSpent} size="sm" variant="negative" />
      </div>

      <div className="bg-card rounded-2xl p-3 shadow-sm space-y-1">
        <p className="text-xs text-muted-foreground">Saved</p>
        <AmountText
          amount={actualSavings}
          size="sm"
          variant={isOnTrack ? "positive" : "warning"}
        />
      </div>

      <div className="bg-card rounded-2xl p-3 shadow-sm space-y-1">
        <p className="text-xs text-muted-foreground">Goal</p>
        <AmountText amount={savingsGoal} size="sm" variant="default" />
      </div>
    </div>
  );
}
