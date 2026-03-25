"use client";

import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useHistory } from "@/lib/hooks/history/useHistory";
import { MonthSummary } from "@/components/history/MonthSummary";
import { TrendChart } from "@/components/history/TrendChart";
import { CategoryBreakdownList } from "@/components/history/CategoryBreakdownList";
import { AmountText, EmptyState } from "@/components/design-system";
import { ChevronLeft, ChevronRight, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HistoryPage() {
  const router = useRouter();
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

  const hasData = profile && cycles.length > 0 && totalSpent > 0;

  return (
    <div className="bg-background pb-28">
      <header className="px-5 pt-10 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">Rocky-Fi</p>
          <h1 className="text-2xl font-bold text-foreground mt-0.5">History</h1>
        </div>
      </header>

      <div className="px-5 py-4 space-y-6">
        {!hasData ? (
          <EmptyState
            icon={<BarChart3 size={40} />}
            title="No history yet"
            description="Start logging expenses to see your spending trends and monthly comparisons here."
            action={
              !profile
                ? { label: "Set up profile", onClick: () => router.push("/settings/profile") }
                : { label: "Log an expense", onClick: () => router.push("/expenses") }
            }
          />
        ) : (
        <>
        {/* Hero card */}
        <div className="bg-muted rounded-2xl p-5 space-y-2">
          {/* Cycle navigator */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSelectedIndex((i) => i + 1)}
              disabled={isOldest}
              className="p-1.5 rounded-full text-foreground disabled:text-muted-foreground/40 disabled:cursor-not-allowed transition-colors hover:bg-background/50"
              aria-label="Previous cycle"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                {cycles[selectedIndex]?.label ?? "—"}
              </p>
              {isNewest && (
                <p className="text-xs text-[#414188] dark:text-[#cdf49d] font-medium mt-0.5">Current cycle</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex((i) => i - 1)}
              disabled={isNewest}
              className="p-1.5 rounded-full text-foreground disabled:text-muted-foreground/40 disabled:cursor-not-allowed transition-colors hover:bg-background/50"
              aria-label="Next cycle"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Total spent */}
          <p className="text-sm text-muted-foreground text-center">Total spent</p>
          <div className="flex justify-center">
            <AmountText amount={totalSpent} size="xl" />
          </div>
        </div>

        {/* Stats */}
        <MonthSummary
          totalSpent={totalSpent}
          actualSavings={actualSavings}
          savingsGoal={savingsGoal}
        />

        {/* Trend chart */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Spending trend</h2>
          <TrendChart data={trendData} selectedBarIndex={selectedBarIndex} />
        </section>

        {/* Category breakdown */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Category breakdown</h2>
          <CategoryBreakdownList breakdown={breakdown} />
        </section>
        </>
        )}
      </div>
    </div>
  );
}
