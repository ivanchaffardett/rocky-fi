"use client";

import { useState, useEffect } from "react";
import { useCurrency } from "@/lib/context/currency.context";
import { CATEGORY_ICONS } from "@/lib/utils/category-icons";
import type { Category, CategoryType } from "@/lib/types";

const PRESET_COLORS = [
  "#ef4444", // red
  "#f59e0b", // amber
  "#22c55e", // green
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#f43f5e", // rose
];

function formatLimit(raw: string) {
  const num = parseFloat(raw);
  if (isNaN(num)) return raw;
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface BudgetSetupProps {
  initial?: Category;
  onSave: (data: Omit<Category, "id">) => void;
  onCancel: () => void;
}

export function BudgetSetup({ initial, onSave, onCancel }: BudgetSetupProps) {
  const { symbol } = useCurrency();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<CategoryType>(initial?.type ?? "dynamic");
  const [limit, setLimit] = useState(initial?.limit ? String(initial.limit) : "");
  const [limitDisplay, setLimitDisplay] = useState(
    initial?.limit ? formatLimit(String(initial.limit)) : ""
  );
  const [color, setColor] = useState(initial?.color ?? PRESET_COLORS[3]);
  const [icon, setIcon] = useState(initial?.icon ?? "");

  // Sync fields if initial changes (edit mode)
  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setType(initial.type);
      const raw = String(initial.limit);
      setLimit(raw);
      setLimitDisplay(formatLimit(raw));
      setColor(initial.color ?? PRESET_COLORS[3]);
      setIcon(initial.icon ?? "");
    }
  }, [initial]);

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const limitNum = parseFloat(limit);
    if (!name.trim() || isNaN(limitNum) || limitNum <= 0) return;

    onSave({
      name: name.trim(),
      type,
      limit: limitNum,
      color,
      icon: icon || undefined,
    });
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-foreground/30"
        onClick={onCancel}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl shadow-xl flex flex-col" style={{ maxHeight: "85dvh" }}>
        <div className="overflow-y-auto p-6 space-y-5 pb-28">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            {initial ? "Edit category" : "New category"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-muted-foreground text-sm hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rent, Groceries"
              required
              className="w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Type toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Type
            </label>
            <div className="flex rounded-xl border border-border overflow-hidden">
              <button
                type="button"
                onClick={() => setType("dynamic")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  type === "dynamic"
                    ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Dynamic
              </button>
              <button
                type="button"
                onClick={() => setType("fixed")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  type === "fixed"
                    ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Fixed
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {type === "fixed"
                ? "Recurring — auto-logged at the start of each billing cycle."
                : "Variable — you log these expenses manually as they happen."}
            </p>
          </div>

          {/* Spending limit */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Spending limit
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                {symbol}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={limitDisplay}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9.]/g, "");
                  setLimit(raw);
                  setLimitDisplay(raw);
                }}
                onBlur={() => setLimitDisplay(formatLimit(limit))}
                onFocus={() => setLimitDisplay(limit)}
                placeholder="0.00"
                required
                className="w-full pl-7 pr-3 py-2.5 border border-border rounded-xl text-sm bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {/* Color swatches */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Color
            </label>
            <div className="flex justify-between">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === c ? "ring-2 ring-offset-2 ring-primary scale-110" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Icon picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Icon <span className="normal-case text-muted-foreground">(optional)</span>
            </label>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICONS.map(({ name, Icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setIcon(icon === name ? "" : name)}
                  className={`h-10 rounded-xl flex items-center justify-center transition-colors ${
                    icon === name
                      ? "bg-primary/10 ring-1 ring-primary"
                      : "bg-muted hover:bg-muted/70"
                  }`}
                >
                  <Icon size={18} className={icon === name ? "text-primary" : "text-muted-foreground"} />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm"
          >
            {initial ? "Update category" : "Save category"}
          </button>
        </form>
        </div>
      </div>
    </>
  );
}
