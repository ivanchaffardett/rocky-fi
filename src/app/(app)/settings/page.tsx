"use client";

import { useState, useEffect } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useIncome } from "@/lib/hooks/income/useIncome";
import type { SavingsGoalType, Currency } from "@/lib/types";

export default function SettingsPage() {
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

  const [income, setIncome] = useState(""); // raw numeric string used for math
  const [incomeDisplay, setIncomeDisplay] = useState(""); // formatted string shown in input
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

  // Populate fields once profile loads
  useEffect(() => {
    if (profile) {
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
      isNaN(incomeNum) ||
      incomeNum <= 0 ||
      isNaN(savingsNum) ||
      savingsNum < 0 ||
      isNaN(cutoffNum) ||
      cutoffNum < 1 ||
      cutoffNum > 28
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

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="bg-card border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Financial profile</p>
      </header>

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-6">
        {/* Currency */}
        <div className="bg-card rounded-2xl p-4 shadow-sm space-y-3">
          <div>
            <p className="text-sm font-medium text-foreground">Currency</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Used across all amounts in the app.
            </p>
          </div>
          <div className="flex rounded-xl border border-border overflow-hidden">
            {(["USD", "EUR"] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  currency === c
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {c === "USD" ? "$ USD" : "€ EUR"}
              </button>
            ))}
          </div>
        </div>

        {/* Net Monthly Income */}
        <div className="bg-card rounded-2xl p-4 shadow-sm space-y-2">
          <label
            htmlFor="income"
            className="block text-sm font-medium text-foreground"
          >
            Net monthly income
          </label>
          <p className="text-xs text-muted-foreground">
            Your take-home pay after taxes and deductions.
          </p>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              {symbol}
            </span>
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
              className="w-full pl-7 pr-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Additional income toggle */}
          <button
            type="button"
            onClick={() => setShowAdditionalIncome((v) => !v)}
            className="flex items-center gap-1 text-xs text-primary font-medium pt-1"
          >
            <span>{showAdditionalIncome ? "−" : "+"}</span>
            <span>Add additional income</span>
            {additionalTotal > 0 && !showAdditionalIncome && (
              <span className="ml-1 text-positive">
                ({symbol}{additionalTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
              </span>
            )}
          </button>

          {showAdditionalIncome && (
            <div className="pt-1 space-y-3">
              {/* Existing entries */}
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
                          className="text-muted-foreground hover:text-negative transition-colors text-lg leading-none"
                          aria-label="Remove"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add form */}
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
                    className="w-full pl-7 pr-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <input
                  type="text"
                  value={newIncomeDesc}
                  onChange={(e) => setNewIncomeDesc(e.target.value)}
                  placeholder="Description"
                  className="flex-[2] px-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddIncome}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-4 rounded-xl text-sm transition-colors shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Savings Goal */}
        <div className="bg-card rounded-2xl p-4 shadow-sm space-y-3">
          <div>
            <p className="text-sm font-medium text-foreground">Savings goal</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              How much you want to save each billing cycle.
            </p>
          </div>

          {/* Toggle */}
          <div className="flex rounded-xl border border-border overflow-hidden">
            <button
              type="button"
              onClick={() => setSavingsType("percentage")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                savingsType === "percentage"
                  ? "bg-primary text-primary-foreground"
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
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Fixed amount
            </button>
          </div>

          <div className="relative">
            {savingsType === "fixed" && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                {symbol}
              </span>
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
              className={`w-full py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                savingsType === "fixed" ? "pl-7 pr-3" : "pl-3 pr-8"
              }`}
            />
            {savingsType === "percentage" && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                %
              </span>
            )}
          </div>

          {/* Live savings preview */}
          {savingsType === "percentage" &&
            parseInt(income, 10) > 0 &&
            parseFloat(savingsValue) > 0 && (
              <p className="text-xs text-positive">
                ≈ {symbol}
                {Math.round(
                  (parseInt(income, 10) * parseFloat(savingsValue)) / 100
                ).toLocaleString("en-US")}{" "}
                / month
              </p>
            )}
        </div>

        {/* Billing Cutoff Day */}
        <div className="bg-card rounded-2xl p-4 shadow-sm space-y-2">
          <label
            htmlFor="cutoff"
            className="block text-sm font-medium text-foreground"
          >
            Billing cycle start day
          </label>
          <p className="text-xs text-muted-foreground">
            The day of the month your billing cycle resets (1–28).
          </p>
          <input
            id="cutoff"
            type="number"
            min="1"
            max="28"
            step="1"
            value={cutoffDay}
            onChange={(e) => setCutoffDay(e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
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
              Please check your values. Income must be positive, cutoff day
              1–28, and percentage savings must be between 0–100.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 active:bg-primary/80 text-primary-foreground font-medium py-3 rounded-2xl transition-colors text-sm"
        >
          Save profile
        </button>
      </form>

    </div>
  );
}
