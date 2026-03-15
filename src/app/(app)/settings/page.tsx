"use client";

import { useState, useEffect } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import type { SavingsGoalType } from "@/lib/types";

export default function SettingsPage() {
  const { profile, loading, updateProfile } = useProfile();

  const [income, setIncome] = useState(""); // raw numeric string used for math
  const [incomeDisplay, setIncomeDisplay] = useState(""); // formatted string shown in input
  const [savingsType, setSavingsType] = useState<SavingsGoalType>("percentage");
  const [savingsValue, setSavingsValue] = useState("");
  const [cutoffDay, setCutoffDay] = useState("1");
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
        <p className="text-gray-500 text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Financial profile</p>
      </header>

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-6">
        {/* Net Monthly Income */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2">
          <label
            htmlFor="income"
            className="block text-sm font-medium text-gray-700"
          >
            Net monthly income
          </label>
          <p className="text-xs text-gray-400">
            Your take-home pay after taxes and deductions.
          </p>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              $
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
              placeholder="0.00"
              required
              className="w-full pl-7 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Savings Goal */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-700">Savings goal</p>
            <p className="text-xs text-gray-400 mt-0.5">
              How much you want to save each billing cycle.
            </p>
          </div>

          {/* Toggle */}
          <div className="flex rounded-xl border border-gray-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setSavingsType("percentage")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                savingsType === "percentage"
                  ? "bg-blue-500 text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              Percentage
            </button>
            <button
              type="button"
              onClick={() => setSavingsType("fixed")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                savingsType === "fixed"
                  ? "bg-blue-500 text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              Fixed amount
            </button>
          </div>

          <div className="relative">
            {savingsType === "fixed" && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                $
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
              className={`w-full py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                savingsType === "fixed" ? "pl-7 pr-3" : "pl-3 pr-8"
              }`}
            />
            {savingsType === "percentage" && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                %
              </span>
            )}
          </div>

          {/* Live savings preview */}
          {savingsType === "percentage" &&
            parseInt(income, 10) > 0 &&
            parseFloat(savingsValue) > 0 && (
              <p className="text-xs text-blue-600">
                ≈ $
                {Math.round(
                  (parseInt(income, 10) * parseFloat(savingsValue)) / 100
                ).toLocaleString("en-US")}{" "}
                / month
              </p>
            )}
        </div>

        {/* Billing Cutoff Day */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2">
          <label
            htmlFor="cutoff"
            className="block text-sm font-medium text-gray-700"
          >
            Billing cycle start day
          </label>
          <p className="text-xs text-gray-400">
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
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Status feedback */}
        {status === "saved" && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <p className="text-sm text-green-700 font-medium">Profile saved.</p>
          </div>
        )}
        {status === "error" && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <p className="text-sm text-red-700">
              Please check your values. Income must be positive, cutoff day
              1–28, and percentage savings must be between 0–100.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-medium py-3 rounded-2xl transition-colors text-sm"
        >
          Save profile
        </button>
      </form>
    </div>
  );
}
