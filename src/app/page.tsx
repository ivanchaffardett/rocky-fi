"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useBudget } from "@/lib/hooks/budget/useBudget";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { useAllocation } from "@/lib/hooks/allocation/useAllocation";
import { useExchangeRates } from "@/lib/hooks/exchange-rate/useExchangeRates";
import { useIncome } from "@/lib/hooks/income/useIncome";
import { useAlerts } from "@/lib/hooks/dashboard/useAlerts";
import { useSavings } from "@/lib/hooks/dashboard/useSavings";
import { seedFixedExpenses } from "@/lib/db/fixed-expenses/fixed-expenses";
import { BottomNav } from "@/components/shared/BottomNav";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { AmountText } from "@/components/design-system";
import { Wallet, ArrowDownLeft, Landmark, Banknote, CircleDollarSign, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const { accounts, updateBalance } = useAccounts();
  const { allocation } = useAllocation();
  const { getTotalBalance } = useExchangeRates();

  const { addIncome } = useIncome(profile?.billingCutoffDay);

  const [heroView, setHeroView] = useState<"spending" | "accounts">("spending");
  const [showAccountBreakdown, setShowAccountBreakdown] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDescription, setIncomeDescription] = useState("");
  const [incomeAccountId, setIncomeAccountId] = useState<number | null>(null);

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
                <button
                  type="button"
                  onClick={() => setShowAccountBreakdown(!showAccountBreakdown)}
                  className="flex items-center gap-1.5 group"
                >
                  <AmountText amount={totalBalance} size="xl" />
                  <ChevronDown
                    size={18}
                    className={`text-muted-foreground group-hover:text-foreground transition-transform ${
                      showAccountBreakdown ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <p className="text-xs text-muted-foreground">
                  To Spend:{" "}
                  <span className="font-medium text-foreground">
                    {primaryCurrency === "EUR" ? "€" : "$"}
                    {toSpendRemaining.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </p>

                {/* Account breakdown — collapsible */}
                {showAccountBreakdown && (
                  <div className="space-y-2 pt-2">
                    {accounts.map((account) => {
                      const symbol = account.currency === "EUR" ? "€" : "$";
                      const AccountIcon = account.type === "bank" ? Landmark : account.type === "cash" ? Banknote : CircleDollarSign;
                      const pct = totalBalance > 0 ? (account.balance / totalBalance) * 100 : 0;
                      return (
                        <div key={account.id} className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                            <AccountIcon size={14} className="text-[#414188] dark:text-[#9fabfc]" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-foreground truncate">{account.name}</p>
                              <p className="text-xs font-medium tabular-nums text-foreground ml-2">
                                {symbol}{account.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                            <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#414188] dark:bg-[#9fabfc] transition-all"
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Income & Expenses side-by-side cards */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowIncomeModal(true)}
                className="rounded-2xl p-4 flex flex-col gap-8 text-left transition-opacity active:opacity-80
                  bg-[linear-gradient(135deg,#d4bfff_0%,#9d7fee_100%)]
                  dark:bg-[linear-gradient(135deg,#19aea0_0%,#052925_100%)]"
              >
                <div className="flex items-center gap-2">
                  <Wallet size={18} className="text-[#2d2060] dark:text-white" />
                  <p className="text-base font-medium text-[#2d2060] dark:text-white">Income</p>
                </div>
                <AmountText amount={spendable} size="lg" />
              </button>
              <button
                type="button"
                onClick={() => router.push("/expenses")}
                className="rounded-2xl p-4 flex flex-col gap-8 text-left transition-opacity active:opacity-80
                  bg-[linear-gradient(135deg,#f5d9f7_0%,#cc8fd4_100%)]
                  dark:bg-[linear-gradient(135deg,#9C27B0_0%,#2a2a68_100%)]"
              >
                <div className="flex items-center gap-2">
                  <ArrowDownLeft size={18} className="text-[#4a1060] dark:text-white" />
                  <p className="text-base font-medium text-[#4a1060] dark:text-white">Expenses</p>
                </div>
                <AmountText amount={totalSpent} size="lg" />
              </button>
            </div>

            {/* Quick actions */}
            <QuickActions />

            {/* Smart alerts — insight banner */}
            <SmartAlerts alerts={alerts} />

            {/* Savings tracker */}
            {savings && <SavingsTracker savings={savings} />}

            {/* Recent transactions */}
            <RecentTransactions expenses={expenses} categories={categories} />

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

    {/* Quick Income Modal */}
    {showIncomeModal && (
      <div className="fixed inset-0 z-[100] flex items-end justify-center">
        <div
          className="absolute inset-0 bg-black/40"
          onClick={() => {
            setShowIncomeModal(false);
            setIncomeAmount("");
            setIncomeDescription("");
            setIncomeAccountId(null);
          }}
        />
        <div className="relative w-full bg-card rounded-t-3xl px-6 pt-6 pb-10 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-foreground">Add Income</h2>
            <button
              type="button"
              onClick={() => {
                setShowIncomeModal(false);
                setIncomeAmount("");
                setIncomeDescription("");
                setIncomeAccountId(null);
              }}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
            >
              <X size={16} className="text-muted-foreground" />
            </button>
          </div>

          <div className="space-y-3">
            {/* Amount */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Amount</label>
              <input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={incomeAmount}
                onChange={(e) => setIncomeAmount(e.target.value)}
                className="w-full bg-muted rounded-xl px-4 py-3 text-foreground text-lg font-medium placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/30"
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
              <input
                type="text"
                placeholder="e.g. Freelance, bonus..."
                value={incomeDescription}
                onChange={(e) => setIncomeDescription(e.target.value)}
                className="w-full bg-muted rounded-xl px-4 py-3 text-foreground text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {/* Account selector */}
            {accounts.length > 0 && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Add to account (optional)</label>
                <div className="grid grid-cols-2 gap-2">
                  {accounts.map((acc) => {
                    const symbol = acc.currency === "EUR" ? "€" : "$";
                    const isSelected = incomeAccountId === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => setIncomeAccountId(isSelected ? null : acc.id!)}
                        className={`flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-colors ${
                          isSelected
                            ? "border-[#414188] dark:border-[#9fabfc] bg-[#414188]/10 dark:bg-[#9fabfc]/10"
                            : "border-border bg-muted"
                        }`}
                      >
                        <p className="text-xs font-medium text-foreground truncate w-full">{acc.name}</p>
                        <p className="text-xs text-muted-foreground">{symbol}{acc.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Button
            onClick={async () => {
              const amount = parseFloat(incomeAmount);
              if (!amount || amount <= 0) return;
              await addIncome(amount, incomeDescription || "Additional income");
              // Update account balance if one was selected
              if (incomeAccountId !== null) {
                const acc = accounts.find((a) => a.id === incomeAccountId);
                if (acc) await updateBalance(acc.id!, acc.balance + amount);
              }
              setIncomeAmount("");
              setIncomeDescription("");
              setIncomeAccountId(null);
              setShowIncomeModal(false);
            }}
            disabled={!incomeAmount || parseFloat(incomeAmount) <= 0}
            className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 disabled:opacity-50 rounded-xl py-3"
          >
            Add Income
          </Button>
        </div>
      </div>
    )}
    </div>
  );
}
