"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Account, AccountType } from "@/lib/types";

interface AccountFormProps {
  account?: Account | null;
  onSave: (data: Omit<Account, "id">) => void;
  onClose: () => void;
}

const accountTypes: { value: AccountType; label: string }[] = [
  { value: "bank", label: "Bank" },
  { value: "cash", label: "Cash" },
  { value: "other", label: "Other" },
];

const currencies = ["USD", "EUR"];

export function AccountForm({ account, onSave, onClose }: AccountFormProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("bank");
  const [balance, setBalance] = useState("");
  const [balanceDisplay, setBalanceDisplay] = useState("");
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    if (account) {
      setName(account.name);
      setType(account.type);
      const raw = String(account.balance);
      setBalance(raw);
      setBalanceDisplay(formatBalance(raw));
      setCurrency(account.currency);
    }
  }, [account]);

  function formatBalance(raw: string) {
    const num = parseFloat(raw);
    if (isNaN(num)) return raw;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const balNum = parseFloat(balance);
    if (!name.trim() || isNaN(balNum) || balNum < 0) return;

    onSave({
      name: name.trim(),
      type,
      balance: balNum,
      currency,
      updatedAt: new Date().toISOString(),
    });
  }

  const symbol = currency === "EUR" ? "€" : "$";
  const inputClass =
    "w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <div className="w-full max-w-lg bg-background rounded-t-3xl p-5 pb-28 space-y-5 animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[85vh]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {account ? "Edit Account" : "New Account"}
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Account name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chase Checking"
              required
              className={inputClass}
            />
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Type</label>
            <div className="flex rounded-xl border border-border overflow-hidden">
              {accountTypes.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    type === t.value
                      ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Currency */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Currency</label>
            <div className="flex rounded-xl border border-border overflow-hidden">
              {currencies.map((c) => (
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

          {/* Balance */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Current balance</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
              <input
                type="text"
                inputMode="decimal"
                value={balanceDisplay}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9.]/g, "");
                  setBalance(raw);
                  setBalanceDisplay(raw);
                }}
                onBlur={() => setBalanceDisplay(formatBalance(balance))}
                onFocus={() => setBalanceDisplay(balance)}
                placeholder="0.00"
                required
                className={`${inputClass} pl-7`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm"
          >
            {account ? "Save Changes" : "Add Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
