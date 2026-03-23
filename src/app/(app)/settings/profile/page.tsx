"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useIncome } from "@/lib/hooks/income/useIncome";
import {
  ArrowLeft,
  Wallet,
  PiggyBank,
  CalendarDays,
  Coins,
  TrendingUp,
  Trash2,
  UserPen,
} from "lucide-react";
import type { SavingsGoalType, Currency } from "@/lib/types";

export default function FinancialProfilePage() {
  const router = useRouter();
  const { profile, loading, updateProfile } = useProfile();
  const { incomes, total: additionalTotal, addIncome, removeIncome } = useIncome(profile?.billingCutoffDay);

  const [showAdditionalIncome, setShowAdditionalIncome] = useState(false);
  const [newIncomeAmount, setNewIncomeAmount] = useState("");
  const [newIncomeAmountDisplay, setNewIncomeAmountDisplay] = useState("");
  const [newIncomeDesc, setNewIncomeDesc] = useState("");

  function formatAmount(raw: string) {
    const num = parseFloat(raw);
    if (isNaN(num)) return raw;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  async function handleAddIncome() {
    const num = parseFloat(newIncomeAmount);
    if (isNaN(num) || num <= 0 || !newIncomeDesc.trim()) return;
    await addIncome(num, newIncomeDesc.trim());
    setNewIncomeAmount("");
    setNewIncomeAmountDisplay("");
    setNewIncomeDesc("");
  }

  const [name, setName] = useState("");
  const [income, setIncome] = useState("");
  const [incomeDisplay, setIncomeDisplay] = useState("");
  const [savingsType, setSavingsType] = useState<SavingsGoalType>("percentage");
  const [savingsValue, setSavingsValue] = useState("");
  const [cutoffDay, setCutoffDay] = useState("1");
  const [currency, setCurrency] = useState<Currency>("USD");
  const symbol = currency === "EUR" ? "€" : "$";
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  function formatIncome(raw: string) {
    const num = parseInt(raw, 10);
    if (isNaN(num)) return raw;
    return num.toLocaleString("en-US");
  }

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      const raw = String(profile.netMonthlyIncome);
      setIncome(raw);
      setIncomeDisplay(formatIncome(raw));
      setSavingsType(profile.savingsGoalType);
      setSavingsValue(String(profile.savingsGoalValue));
      setCutoffDay(String(profile.billingCutoffDay));
      setCurrency(profile.currency ?? "USD");
    }
  }, [profile]);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");

    const incomeNum = parseInt(income, 10);
    const savingsNum = parseFloat(savingsValue);
    const cutoffNum = parseInt(cutoffDay, 10);

    if (
      isNaN(incomeNum) || incomeNum <= 0 ||
      isNaN(savingsNum) || savingsNum < 0 ||
      isNaN(cutoffNum) || cutoffNum < 1 || cutoffNum > 28
    ) {
      setStatus("error");
      return;
    }

    if (savingsType === "percentage" && savingsNum > 100) {
      setStatus("error");
      return;
    }

    try {
      await updateProfile({
        name: name.trim() || undefined,
        netMonthlyIncome: incomeNum,
        savingsGoalType: savingsType,
        savingsGoalValue: savingsNum,
        billingCutoffDay: cutoffNum,
        currency,
      });
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  const inputClass =
    "w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

  return (
    <div className="bg-background pb-6">
      {/* Gradient header */}
      <div className="bg-[linear-gradient(179deg,#cdf49d_0%,#ffffff_100%)] dark:bg-[linear-gradient(160deg,#1a2e12_0%,#1e1d3a_100%)]">
        <header className="px-5 pt-10 pb-16 flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full bg-white/60 dark:bg-white/10 flex items-center justify-center transition-colors hover:bg-white/80 dark:hover:bg-white/20"
          >
            <ArrowLeft size={20} className="text-[#414188] dark:text-[#cdf49d]" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#414188]/60 dark:text-[#cdf49d]">
              Settings
            </p>
            <h1 className="text-2xl font-bold text-[#414188] dark:text-white mt-0.5">
              Financial Profile
            </h1>
          </div>
        </header>
      </div>

      {/* Content card */}
      <div className="bg-background rounded-t-[3rem] -mt-8 relative z-10 shadow-[0_-8px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)] px-5 pt-8 pb-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Section: Personal */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-1">
              Personal
            </p>

            <div className="bg-card rounded-2xl shadow-sm overflow-hidden">
              <div className="px-4 py-4 space-y-3 bg-card">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                    <UserPen size={18} className="text-[#414188] dark:text-[#9fabfc]" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Your name</p>
                    <p className="text-xs text-muted-foreground">Used in greetings and your profile.</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ivan"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section: Your Finances */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-1">
              Your Finances
            </p>

            <div className="bg-card rounded-2xl shadow-sm overflow-hidden divide-y divide-border">

              {/* Currency */}
              <div className="px-4 py-4 space-y-3 bg-card">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                    <Coins size={18} className="text-[#414188] dark:text-[#9fabfc]" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Currency</p>
                    <p className="text-xs text-muted-foreground">Used across all amounts in the app.</p>
                  </div>
                </div>
                <div className="flex rounded-xl border border-border overflow-hidden">
                  {(["USD", "EUR"] as Currency[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`flex-1 py-2 text-sm font-medium transition-colors ${
                        currency === c
                          ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {c === "USD" ? "$ USD" : "€ EUR"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Net Monthly Income */}
              <div className="px-4 py-4 space-y-3 bg-[#efeef3] dark:bg-[#9fabfc]/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                    <Wallet size={18} className="text-[#414188] dark:text-[#9fabfc]" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Net monthly income</p>
                    <p className="text-xs text-muted-foreground">Your take-home pay after taxes.</p>
                  </div>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
                  <input
                    id="income"
                    type="text"
                    inputMode="decimal"
                    value={incomeDisplay}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, "");
                      setIncome(raw);
                      setIncomeDisplay(raw);
                    }}
                    onBlur={() => setIncomeDisplay(formatIncome(income))}
                    onFocus={() => setIncomeDisplay(income)}
                    placeholder="0"
                    required
                    className={`${inputClass} pl-7`}
                  />
                </div>

                {/* Additional income */}
                <button
                  type="button"
                  onClick={() => setShowAdditionalIncome((v) => !v)}
                  className="flex items-center gap-1.5 text-xs text-[#414188] dark:text-[#9fabfc] font-medium"
                >
                  <TrendingUp size={13} />
                  <span>Additional income</span>
                  {additionalTotal > 0 && !showAdditionalIncome && (
                    <span className="ml-1 text-positive">
                      (+{symbol}{additionalTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </span>
                  )}
                </button>

                {showAdditionalIncome && (
                  <div className="space-y-3">
                    {incomes.length > 0 && (
                      <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                        {incomes.map((entry) => (
                          <div key={entry.id} className="flex items-center justify-between px-3 py-2.5">
                            <div>
                              <p className="text-sm text-foreground">{entry.description}</p>
                              <p className="text-xs text-muted-foreground">{entry.date}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-medium text-positive">
                                +{symbol}{entry.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeIncome(entry.id!)}
                                className="text-muted-foreground hover:text-negative transition-colors"
                                aria-label="Remove"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={newIncomeAmountDisplay}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/[^0-9.]/g, "");
                            setNewIncomeAmount(raw);
                            setNewIncomeAmountDisplay(raw);
                          }}
                          onBlur={() => setNewIncomeAmountDisplay(formatAmount(newIncomeAmount))}
                          onFocus={() => setNewIncomeAmountDisplay(newIncomeAmount)}
                          placeholder="0.00"
                          className={`${inputClass} pl-7`}
                        />
                      </div>
                      <input
                        type="text"
                        value={newIncomeDesc}
                        onChange={(e) => setNewIncomeDesc(e.target.value)}
                        placeholder="Description"
                        className={`flex-[2] ${inputClass}`}
                      />
                      <button
                        type="button"
                        onClick={handleAddIncome}
                        className="bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] font-medium px-4 rounded-xl text-sm transition-colors hover:opacity-90 shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Savings Goal */}
              <div className="px-4 py-4 space-y-3 bg-card">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                    <PiggyBank size={18} className="text-[#414188] dark:text-[#9fabfc]" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Savings goal</p>
                    <p className="text-xs text-muted-foreground">How much to save each billing cycle.</p>
                  </div>
                </div>
                <div className="flex rounded-xl border border-border overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSavingsType("percentage")}
                    className={`flex-1 py-2 text-sm font-medium transition-colors ${
                      savingsType === "percentage"
                        ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Percentage
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavingsType("fixed")}
                    className={`flex-1 py-2 text-sm font-medium transition-colors ${
                      savingsType === "fixed"
                        ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Fixed amount
                  </button>
                </div>
                <div className="relative">
                  {savingsType === "fixed" && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
                  )}
                  <input
                    type="number"
                    min="0"
                    max={savingsType === "percentage" ? 100 : undefined}
                    step={savingsType === "percentage" ? "1" : "0.01"}
                    value={savingsValue}
                    onChange={(e) => setSavingsValue(e.target.value)}
                    placeholder={savingsType === "percentage" ? "20" : "0.00"}
                    required
                    className={`${inputClass} ${savingsType === "fixed" ? "pl-7" : "pr-8"}`}
                  />
                  {savingsType === "percentage" && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                  )}
                </div>
                {savingsType === "percentage" && parseInt(income, 10) > 0 && parseFloat(savingsValue) > 0 && (
                  <p className="text-xs text-positive">
                    ≈ {symbol}{Math.round((parseInt(income, 10) * parseFloat(savingsValue)) / 100).toLocaleString("en-US")} / month
                  </p>
                )}
              </div>

              {/* Billing Cycle */}
              <div className="px-4 py-4 space-y-3 bg-[#efeef3] dark:bg-[#9fabfc]/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                    <CalendarDays size={18} className="text-[#414188] dark:text-[#9fabfc]" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Billing cycle start day</p>
                    <p className="text-xs text-muted-foreground">Day of the month your cycle resets (1–28).</p>
                  </div>
                </div>
                <input
                  id="cutoff"
                  type="number"
                  min="1"
                  max="28"
                  step="1"
                  value={cutoffDay}
                  onChange={(e) => setCutoffDay(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

            </div>
          </div>

          {/* Status feedback */}
          {status === "saved" && (
            <div className="bg-positive-subtle border border-positive/20 rounded-xl px-4 py-3">
              <p className="text-sm text-positive font-medium">Profile saved.</p>
            </div>
          )}
          {status === "error" && (
            <div className="bg-negative-subtle border border-negative/20 rounded-xl px-4 py-3">
              <p className="text-sm text-negative">
                Please check your values. Income must be positive, cutoff day 1–28, and percentage savings 0–100.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm"
          >
            Save profile
          </button>

        </form>
      </div>
    </div>
  );
}
