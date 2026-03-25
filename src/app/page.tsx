"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { useAllocation } from "@/lib/hooks/allocation/useAllocation";
import { useExchangeRates } from "@/lib/hooks/exchange-rate/useExchangeRates";
import { useAlerts } from "@/lib/hooks/dashboard/useAlerts";
import { useSavings } from "@/lib/hooks/dashboard/useSavings";
import { seedFixedExpenses } from "@/lib/db/fixed-expenses/fixed-expenses";
import { BottomNav } from "@/components/shared/BottomNav";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AmountText } from "@/components/design-system";
import { Wallet, ArrowDownLeft } from "lucide-react";
import { BudgetOverview } from "@/components/dashboard/BudgetOverview";
import { SavingsTracker } from "@/components/dashboard/SavingsTracker";
import { SmartAlerts } from "@/components/dashboard/SmartAlerts";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { QuickActions } from "@/components/dashboard/QuickActions";
import {
  getCategoryBreakdown,
  getTotalSpent,
  getSpendableIncome,
  computeAllocationAmounts,
  getToSpendRemaining,
} from "@/lib/utils/calculations";
import { getBillingCycleRange } from "@/lib/utils/dates";

export default function HomePage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();
  const { expenses } = useExpenses(profile?.billingCutoffDay);
  const { categories } = useBudget();
  const { accounts } = useAccounts();
  const { allocation } = useAllocation();
  const { getTotalBalance } = useExchangeRates();

  const [heroView, setHeroView] = useState<"spending" | "accounts">("spending");

  useEffect(() => {
    if (profile?.billingCutoffDay) {
      seedFixedExpenses(profile.billingCutoffDay);
    }
  }, [profile?.billingCutoffDay]);

  const breakdown = getCategoryBreakdown(categories, expenses);
  const alerts = useAlerts(profile, categories, expenses);
  const savings = useSavings(profile, expenses);

  const totalSpent = getTotalSpent(expenses);
  const spendable = profile ? getSpendableIncome(profile) : 0;

  const primaryCurrency = profile?.currency ?? "USD";
  const totalBalance = getTotalBalance(accounts, primaryCurrency);

  const alloc = allocation
    ? computeAllocationAmounts(
        totalBalance,
        allocation.mode,
        allocation.percentage,
        allocation.toSaveAmount
      )
    : { toSave: 0, toSpend: totalBalance };
  const toSpendRemaining = getToSpendRemaining(alloc.toSpend, expenses);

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
    <div className="flex flex-col h-dvh overflow-hidden bg-background">
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <header className="px-5 pt-10 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">Rocky-Fi</p>
          <h1 className="text-2xl font-bold text-foreground mt-0.5">{greeting}!</h1>
          {cycleLabel && (
            <p className="text-xs text-muted-foreground mt-1">{cycleLabel}</p>
          )}
        </div>
        <ThemeToggle />
      </header>

      <div className="px-5 py-4 space-y-5">
        {!profile ? (
          /* No profile — onboarding prompt */
          <div className="bg-primary-subtle rounded-2xl p-5">
            <p className="text-sm font-semibold text-foreground">Set up your profile</p>
            <p className="text-xs text-muted-foreground mt-1 mb-3">
              Add your income and billing cycle to start tracking.
            </p>
            <button
              type="button"
              onClick={() => router.push("/settings")}
              className="text-sm font-medium text-[#414188] dark:text-[#cdf49d] hover:opacity-80 transition-opacity"
            >
              Go to Profile →
            </button>
          </div>
        ) : (
          <>
            {/* Hero toggle pill — only when accounts are set up */}
            {accounts.length > 0 && (
              <div className="flex rounded-xl border border-border overflow-hidden w-fit">
                <button
                  type="button"
                  onClick={() => setHeroView("spending")}
                  className={`px-4 py-1.5 text-xs font-medium transition-colors ${
                    heroView === "spending"
                      ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  Spending
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView("accounts")}
                  className={`px-4 py-1.5 text-xs font-medium transition-colors ${
                    heroView === "accounts"
                      ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  Accounts
                </button>
              </div>
            )}

            {/* Hero amount */}
            {heroView === "spending" ? (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Your balance</p>
                <AmountText amount={spendable - totalSpent} size="xl" />
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
                <AmountText amount={totalBalance} size="xl" />
                <p className="text-xs text-muted-foreground">
                  To Spend:{" "}
                  <span className="font-medium text-foreground">
                    {primaryCurrency === "EUR" ? "€" : "$"}
                    {toSpendRemaining.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </p>
              </div>
            )}

            {/* Income & Expenses side-by-side cards */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-2xl p-4 flex flex-col gap-8
                  bg-[linear-gradient(135deg,#d4bfff_0%,#9d7fee_100%)]
                  dark:bg-[linear-gradient(135deg,#19aea0_0%,#052925_100%)]"
              >
                <div className="flex items-center gap-2">
                  <Wallet size={18} className="text-[#2d2060] dark:text-white" />
                  <p className="text-base font-medium text-[#2d2060] dark:text-white">Income</p>
                </div>
                <AmountText amount={spendable} size="lg" />
              </div>
              <div
                className="rounded-2xl p-4 flex flex-col gap-8
                  bg-[linear-gradient(135deg,#f5d9f7_0%,#cc8fd4_100%)]
                  dark:bg-[linear-gradient(135deg,#9C27B0_0%,#2a2a68_100%)]"
              >
                <div className="flex items-center gap-2">
                  <ArrowDownLeft size={18} className="text-[#4a1060] dark:text-white" />
                  <p className="text-base font-medium text-[#4a1060] dark:text-white">Expenses</p>
                </div>
                <AmountText amount={totalSpent} size="lg" />
              </div>
            </div>

            {/* Quick actions */}
            <QuickActions />

            {/* Smart alerts — insight banner */}
            <SmartAlerts alerts={alerts} />

            {/* Recent transactions */}
            <RecentTransactions expenses={expenses} categories={categories} />

            {/* Savings tracker */}
            {savings && <SavingsTracker savings={savings} />}

            {/* Categories — budget overview */}
            <BudgetOverview
              breakdown={breakdown}
              onGoToBudget={() => router.push("/budget")}
            />
          </>
        )}
      </div>
    </div>
    <BottomNav />
    </div>
  );
}
