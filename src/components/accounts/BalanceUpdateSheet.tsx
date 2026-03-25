"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Account } from "@/lib/types";

interface BalanceUpdateSheetProps {
  account: Account;
  onSave: (id: number, newBalance: number) => void;
  onClose: () => void;
}

export function BalanceUpdateSheet({ account, onSave, onClose }: BalanceUpdateSheetProps) {
  const [value, setValue] = useState(String(account.balance));
  const [display, setDisplay] = useState(
    account.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );

  const symbol = account.currency === "EUR" ? "€" : "$";

  function formatVal(raw: string) {
    const num = parseFloat(raw);
    if (isNaN(num)) return raw;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = parseFloat(value);
    if (isNaN(num) || num < 0) return;
    onSave(account.id!, num);
  }

  const inputClass =
    "w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <div className="w-full max-w-lg bg-background rounded-t-3xl p-5 pb-28 space-y-5 animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[85vh]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Update Balance</h2>
            <p className="text-sm text-muted-foreground">{account.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">New balance ({account.currency})</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
              <input
                type="text"
                inputMode="decimal"
                value={display}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9.]/g, "");
                  setValue(raw);
                  setDisplay(raw);
                }}
                onBlur={() => setDisplay(formatVal(value))}
                onFocus={() => setDisplay(value)}
                placeholder="0.00"
                autoFocus
                className={`${inputClass} pl-7 text-2xl font-medium py-4`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm"
          >
            Save Balance
          </button>
        </form>
      </div>
    </div>
  );
}
