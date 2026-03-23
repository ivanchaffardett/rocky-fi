"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useExchangeRates } from "@/lib/hooks/exchange-rate/useExchangeRates";
import { EmptyState } from "@/components/design-system";
import { ArrowLeft, Plus, ArrowLeftRight, Trash2, X } from "lucide-react";

const currencies = ["USD", "EUR", "GBP", "BRL", "ARS", "COP"];

export default function ExchangeRatesPage() {
  const router = useRouter();
  const { rates, loading, saveRate, removeRate } = useExchangeRates();

  const [showForm, setShowForm] = useState(false);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [rateValue, setRateValue] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const num = parseFloat(rateValue);
    if (isNaN(num) || num <= 0 || fromCurrency === toCurrency) return;
    await saveRate({
      fromCurrency,
      toCurrency,
      rate: num,
      updatedAt: new Date().toISOString(),
    });
    setRateValue("");
    setShowForm(false);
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
        <header className="px-5 pt-10 pb-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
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
                Exchange Rates
              </h1>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-10 h-10 rounded-full bg-[#414188] dark:bg-[#cdf49d] flex items-center justify-center shadow-md transition-transform hover:scale-105"
          >
            <Plus size={20} className="text-white dark:text-[#1a1a3e]" />
          </button>
        </header>
      </div>

      {/* Content card */}
      <div className="bg-background rounded-t-[3rem] -mt-8 relative z-10 shadow-[0_-8px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)] px-5 pt-8 pb-6">
        {rates.length === 0 ? (
          <EmptyState
            icon={<ArrowLeftRight size={40} className="text-muted-foreground" />}
            title="No exchange rates"
            description="Add rates to convert between currencies for multi-currency accounts."
            action={{ label: "Add Rate", onClick: () => setShowForm(true) }}
          />
        ) : (
          <div className="space-y-3">
            {rates.map((r) => (
              <div
                key={r.id}
                className="bg-muted rounded-2xl px-4 py-4 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{r.fromCurrency}</span>
                    <ArrowLeftRight size={14} className="text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">{r.toCurrency}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    1 {r.fromCurrency} = {r.rate.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 })} {r.toCurrency}
                  </p>
                </div>
                <button
                  onClick={() => removeRate(r.id!)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-negative transition-colors"
                  aria-label="Remove rate"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/edit rate bottom sheet */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-lg bg-background rounded-t-3xl p-5 pb-8 space-y-5 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Add Exchange Rate</h2>
              <button
                onClick={() => setShowForm(false)}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">From</label>
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className={inputClass}
                  >
                    {currencies.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">To</label>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className={inputClass}
                  >
                    {currencies.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {fromCurrency === toCurrency && (
                <p className="text-xs text-warning">From and To currencies must be different.</p>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Rate (1 {fromCurrency} = ? {toCurrency})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={rateValue}
                  onChange={(e) => setRateValue(e.target.value.replace(/[^0-9.]/g, ""))}
                  placeholder="0.00"
                  required
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={fromCurrency === toCurrency}
                className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm disabled:opacity-50"
              >
                Save Rate
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
