"use client";

import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useHistory } from "@/lib/hooks/history/useHistory";
import { MonthSummary } from "@/components/history/MonthSummary";
import { TrendChart } from "@/components/history/TrendChart";
import { CategoryBreakdownList } from "@/components/history/CategoryBreakdownList";

export default function HistoryPage() {
  const { profile, loading: profileLoading } = useProfile();
  const {
    cycles,
    selectedIndex,
    setSelectedIndex,
    breakdown,
    totalSpent,
    actualSavings,
    savingsGoal,
    trendData,
    loading,
  } = useHistory(profile);

  const isOldest = selectedIndex === cycles.length - 1;
  const isNewest = selectedIndex === 0;

  // In trendData (oldest→newest), the selected bar index is the mirror of selectedIndex
  const selectedBarIndex = trendData.length - 1 - selectedIndex;

  if (profileLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="bg-card border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-foreground">History</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Month-over-month overview</p>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Cycle navigator */}
        <div className="flex items-center justify-between gap-2 bg-card rounded-2xl px-4 py-3 shadow-sm">
          <button
            type="button"
            onClick={() => setSelectedIndex((i) => i + 1)}
            disabled={isOldest}
            className="text-primary disabled:text-muted-foreground disabled:cursor-not-allowed text-lg leading-none px-1"
            aria-label="Previous cycle"
          >
            ←
          </button>

          <div className="text-center">
            <p className="text-sm font-medium text-foreground">
              {cycles[selectedIndex]?.label ?? "—"}
            </p>
            {isNewest && (
              <p className="text-xs text-primary font-medium mt-0.5">Current cycle</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSelectedIndex((i) => i - 1)}
            disabled={isNewest}
            className="text-primary disabled:text-muted-foreground disabled:cursor-not-allowed text-lg leading-none px-1"
            aria-label="Next cycle"
          >
            →
          </button>
        </div>

        {/* Stats */}
        <MonthSummary
          totalSpent={totalSpent}
          actualSavings={actualSavings}
          savingsGoal={savingsGoal}
        />

        {/* Trend chart */}
        <TrendChart data={trendData} selectedBarIndex={selectedBarIndex} />

        {/* Category breakdown */}
        <CategoryBreakdownList breakdown={breakdown} />
      </div>
    </div>
  );
}
