"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { useAlerts } from "@/lib/hooks/dashboard/useAlerts";
import { useSavings } from "@/lib/hooks/dashboard/useSavings";
import { seedFixedExpenses } from "@/lib/db/fixed-expenses/fixed-expenses";
import { BottomNav } from "@/components/shared/BottomNav";
import { RockyLogo } from "@/components/shared/RockyLogo";
import { AmountText } from "@/components/design-system";
import { BudgetOverview } from "@/components/dashboard/BudgetOverview";
import { SavingsTracker } from "@/components/dashboard/SavingsTracker";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { SmartAlerts } from "@/components/dashboard/SmartAlerts";
import { getCategoryBreakdown, getTotalSpent, getSpendableIncome } from "@/lib/utils/calculations";
import { getBillingCycleRange } from "@/lib/utils/dates";

export default function HomePage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();
  const { expenses } = useExpenses(profile?.billingCutoffDay);
  const { categories } = useBudget();

  useEffect(() => {
    if (profile?.billingCutoffDay) {
      seedFixedExpenses(profile.billingCutoffDay);
    }
  }, [profile?.billingCutoffDay]);

  const breakdown = getCategoryBreakdown(categories, expenses);
  const alerts = useAlerts(profile, categories, expenses);
  const savings = useSavings(profile, expenses);

  const totalSpent  = getTotalSpent(expenses);
  const spendable   = profile ? getSpendableIncome(profile) : 0;
  const remaining   = spendable - totalSpent;

  const cycleLabel = profile?.billingCutoffDay
    ? (() => {
        const { start, end } = getBillingCycleRange(profile.billingCutoffDay);
        const fmt = (d: Date) =>
          d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return `${fmt(start)} – ${fmt(end)}`;
      })()
    : null;

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 pt-8 pb-6 flex items-center gap-4">
        <RockyLogo size={64} />
        <div>
          <p className="text-sm text-muted-foreground">{greeting}</p>
          <h1 className="text-2xl font-semibold text-foreground mt-0.5">Rocky-Fi</h1>
          {cycleLabel && (
            <p className="text-xs text-muted-foreground mt-1">Cycle: {cycleLabel}</p>
          )}
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {!profile ? (
          /* No profile — onboarding prompt */
          <div className="bg-primary/10 rounded-2xl p-4">
            <p className="text-sm font-medium text-primary">Set up your profile</p>
            <p className="text-xs text-muted-foreground mt-0.5 mb-3">
              Add your income and billing cycle to start tracking.
            </p>
            <button
              type="button"
              onClick={() => router.push("/settings")}
              className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
            >
              Go to Settings →
            </button>
          </div>
        ) : (
          <>
            {/* Cycle totals */}
            <div className="bg-card rounded-2xl p-4 shadow-sm">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
                This cycle
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">Spent</span>
                  <AmountText amount={totalSpent} size="md" variant="negative" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">Spendable</span>
                  <AmountText amount={spendable} size="md" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">Left</span>
                  <AmountText
                    amount={remaining}
                    size="md"
                    variant={remaining >= 0 ? "positive" : "negative"}
                  />
                </div>
              </div>
            </div>

            {/* Smart alerts */}
            <SmartAlerts alerts={alerts} />

            {/* Savings tracker */}
            {savings && <SavingsTracker savings={savings} />}

            {/* Spending chart */}
            <SpendingChart breakdown={breakdown} />

            {/* Budget overview per category */}
            <BudgetOverview
              breakdown={breakdown}
              onGoToBudget={() => router.push("/budget")}
            />
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
