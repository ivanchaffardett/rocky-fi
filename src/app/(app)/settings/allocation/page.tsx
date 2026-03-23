"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { useAllocation } from "@/lib/hooks/allocation/useAllocation";
import { useExchangeRates } from "@/lib/hooks/exchange-rate/useExchangeRates";
import { useSavingsBuckets } from "@/lib/hooks/savings-bucket/useSavingsBuckets";
import { AmountText } from "@/components/design-system";
import {
  ArrowLeft,
  Wallet,
  PiggyBank,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import type { AllocationMode } from "@/lib/types";

export default function AllocationPage() {
  const router = useRouter();
  const { profile } = useProfile();
  const { accounts } = useAccounts();
  const { allocation, loading: allocationLoading, saveAllocation } = useAllocation();
  const { getTotalBalance } = useExchangeRates();
  const { buckets, loading: bucketsLoading, addBucket, updateBucket, removeBucket } = useSavingsBuckets();

  const loading = allocationLoading || bucketsLoading;

  const primaryCurrency = profile?.currency ?? "USD";
  const totalBalance = getTotalBalance(accounts, primaryCurrency);

  // Allocation form state
  const [mode, setMode] = useState<AllocationMode>("percentage");
  const [percentage, setPercentage] = useState("20");
  const [fixedSave, setFixedSave] = useState("");

  // Bucket form state
  const [showBucketForm, setShowBucketForm] = useState(false);
  const [editingBucketId, setEditingBucketId] = useState<number | null>(null);
  const [bucketName, setBucketName] = useState("");
  const [bucketAmount, setBucketAmount] = useState("");

  useEffect(() => {
    if (allocation) {
      setMode(allocation.mode);
      if (allocation.percentage !== undefined) setPercentage(String(allocation.percentage));
      setFixedSave(String(allocation.toSaveAmount));
    }
  }, [allocation]);

  // Compute current split
  const toSave =
    mode === "percentage"
      ? Math.round((parseFloat(percentage || "0") / 100) * totalBalance * 100) / 100
      : parseFloat(fixedSave || "0");
  const toSpend = totalBalance - toSave;

  async function handleSaveAllocation() {
    await saveAllocation({
      mode,
      percentage: mode === "percentage" ? parseFloat(percentage || "0") : undefined,
      toSaveAmount: toSave,
      toSpendAmount: toSpend,
    });
  }

  // Bucket helpers
  function openBucketForm(id?: number) {
    if (id !== undefined) {
      const b = buckets.find((b) => b.id === id);
      if (b) {
        setBucketName(b.name);
        setBucketAmount(String(b.amount));
        setEditingBucketId(id);
      }
    } else {
      setBucketName("");
      setBucketAmount("");
      setEditingBucketId(null);
    }
    setShowBucketForm(true);
  }

  async function handleSaveBucket(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(bucketAmount);
    if (!bucketName.trim() || isNaN(amt) || amt < 0) return;

    if (editingBucketId !== null) {
      await updateBucket(editingBucketId, { name: bucketName.trim(), amount: amt });
    } else {
      await addBucket({ name: bucketName.trim(), amount: amt });
    }
    setShowBucketForm(false);
    setEditingBucketId(null);
  }

  const totalBucketed = buckets.reduce((sum, b) => sum + b.amount, 0);
  const unallocatedSavings = toSave - totalBucketed;

  const inputClass =
    "w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  const symbol = primaryCurrency === "EUR" ? "€" : "$";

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
              Allocation & Savings
            </h1>
          </div>
        </header>
      </div>

      {/* Content card */}
      <div className="bg-background rounded-t-[3rem] -mt-8 relative z-10 shadow-[0_-8px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)] px-5 pt-8 pb-6 space-y-6">

        {/* Total balance context */}
        <div className="bg-muted rounded-2xl p-4 text-center">
          <p className="text-xs font-medium text-muted-foreground mb-1">Total Balance</p>
          <AmountText amount={totalBalance} size="lg" />
        </div>

        {/* Allocation mode */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-1">
            Split Mode
          </p>
          <div className="flex rounded-xl border border-border overflow-hidden">
            <button
              type="button"
              onClick={() => setMode("percentage")}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                mode === "percentage"
                  ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Percentage
            </button>
            <button
              type="button"
              onClick={() => setMode("fixed")}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                mode === "fixed"
                  ? "bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e]"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Fixed Amount
            </button>
          </div>

          <div className="mt-3">
            {mode === "percentage" ? (
              <div className="space-y-2">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={percentage}
                    onChange={(e) => setPercentage(e.target.value)}
                    className={`${inputClass} pr-8`}
                    placeholder="20"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {percentage}% of your total balance goes to savings
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={fixedSave}
                    onChange={(e) => setFixedSave(e.target.value.replace(/[^0-9.]/g, ""))}
                    className={`${inputClass} pl-7`}
                    placeholder="0.00"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Fixed amount reserved for savings
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Preview split */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-xl bg-positive/10 flex items-center justify-center">
                <PiggyBank size={16} className="text-positive" />
              </span>
              <p className="text-xs font-medium text-muted-foreground">To Save</p>
            </div>
            <AmountText amount={Math.max(0, toSave)} size="md" variant="positive" />
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center">
                <Wallet size={16} className="text-[#414188] dark:text-[#9fabfc]" />
              </span>
              <p className="text-xs font-medium text-muted-foreground">To Spend</p>
            </div>
            <AmountText amount={Math.max(0, toSpend)} size="md" />
          </div>
        </div>

        <button
          onClick={handleSaveAllocation}
          className="w-full bg-[#414188] dark:bg-[#cdf49d] text-white dark:text-[#1a1a3e] hover:opacity-90 active:opacity-80 font-medium py-3 rounded-2xl transition-colors text-sm"
        >
          Save Allocation
        </button>

        {/* Savings Buckets */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Savings Buckets
            </p>
            <button
              onClick={() => openBucketForm()}
              className="flex items-center gap-1 text-xs font-medium text-[#414188] dark:text-[#9fabfc]"
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          </div>

          {buckets.length === 0 ? (
            <div className="bg-muted rounded-2xl p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No savings buckets yet. Create one to organize your savings.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {buckets.map((b) => {
                const pct = toSave > 0 ? Math.round((b.amount / toSave) * 100) : 0;
                return (
                  <div key={b.id} className="bg-muted rounded-2xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{b.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {symbol}{b.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        {pct > 0 && <span className="ml-1">({pct}% of savings)</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openBucketForm(b.id!)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Edit bucket"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => removeBucket(b.id!)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-negative transition-colors"
                        aria-label="Delete bucket"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Unallocated savings */}
              {unallocatedSavings > 0 && (
                <p className="text-xs text-muted-foreground px-1 pt-1">
                  {symbol}{unallocatedSavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} unallocated
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bucket form bottom sheet */}
      {showBucketForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-lg bg-background rounded-t-3xl p-5 pb-8 space-y-5 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                {editingBucketId !== null ? "Edit Bucket" : "New Bucket"}
              </h2>
              <button
                onClick={() => {
                  setShowBucketForm(false);
                  setEditingBucketId(null);
                }}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveBucket} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Bucket name</label>
                <input
                  type="text"
                  value={bucketName}
                  onChange={(e) => setBucketName(e.target.value)}
                  placeholder="e.g. Emergency fund"
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Amount ({primaryCurrency})</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{symbol}</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={bucketAmount}
                    onChange={(e) => setBucketAmount(e.target.value.replace(/[^0-9.]/g, ""))}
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
                {editingBucketId !== null ? "Save Changes" : "Add Bucket"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
