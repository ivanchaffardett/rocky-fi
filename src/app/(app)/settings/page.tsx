"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { useAccounts } from "@/lib/hooks/account/useAccounts";
import { useAllocation } from "@/lib/hooks/allocation/useAllocation";
import { useExchangeRates } from "@/lib/hooks/exchange-rate/useExchangeRates";
import { useExpenses } from "@/lib/hooks/expense/useExpenses";
import { useSyncContext } from "@/lib/context/sync.context";
import { AmountText } from "@/components/design-system";
import { Settings, Wallet, PiggyBank, BadgeDollarSign, ChevronRight, Cloud, LogOut, RefreshCw, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportData, importData } from "@/lib/utils/data-transfer";
import { useRef, useState } from "react";
import {
  computeAllocationAmounts,
  getToSpendRemaining,
  getToSaveRemaining,
} from "@/lib/utils/calculations";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();
  const { accounts, loading: accountsLoading } = useAccounts();
  const { allocation, loading: allocationLoading } = useAllocation();
  const { getTotalBalance, loading: ratesLoading } = useExchangeRates();
  const { expenses } = useExpenses(profile?.billingCutoffDay);
  const { user, isSyncing, lastSyncedAt, error: syncError, syncNow, signOut } = useSyncContext();
  const importRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const loading = profileLoading || accountsLoading || allocationLoading || ratesLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  const primaryCurrency = profile?.currency ?? "USD";
  const totalBalance = getTotalBalance(accounts, primaryCurrency);

  // Compute allocation splits
  const alloc = allocation
    ? computeAllocationAmounts(
        totalBalance,
        allocation.mode,
        allocation.percentage,
        allocation.toSaveAmount
      )
    : { toSave: 0, toSpend: totalBalance };

  const toSpendRemaining = getToSpendRemaining(alloc.toSpend, expenses);
  const toSaveRemaining = getToSaveRemaining(alloc.toSave, expenses);

  // User initials for avatar
  const name = profile?.name ?? "";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="bg-background pb-28">
      {/* Lighter purple gradient header */}
      <div className="bg-[#ebe7f7] dark:bg-[#2d2554] rounded-b-[3rem]">
        <header className="px-5 pt-10 pb-20 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-[#414188]/60 dark:text-[#c4b5fd]">
              Rocky-Fi
            </p>
            <h1 className="text-2xl font-bold text-[#414188] dark:text-white mt-0.5">
              Profile
            </h1>
          </div>
          <Link
            href="/settings/hub"
            className="w-10 h-10 rounded-full bg-white/40 dark:bg-white/10 flex items-center justify-center transition-colors hover:bg-white/60 dark:hover:bg-white/20"
          >
            <Settings size={20} className="text-[#414188] dark:text-[#c4b5fd]" />
          </Link>
        </header>
      </div>

      {/* Profile card overlapping gradient */}
      <div className="mx-5 -mt-14 relative z-10 bg-white dark:bg-card rounded-3xl shadow-sm px-6 pt-14 pb-6 flex flex-col items-center">
        <div className="absolute -top-7 w-20 h-20 rounded-full bg-[linear-gradient(135deg,#414188_0%,#9fabfc_100%)] flex items-center justify-center shadow-md">
          {initials ? (
            <span className="text-2xl font-bold text-white">{initials}</span>
          ) : (
            <span className="text-2xl font-bold text-white/60">?</span>
          )}
        </div>
        <p className="text-lg font-semibold text-foreground mt-1">
          {greeting}{name ? `, ${name.split(" ")[0]}` : ""}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your financial overview
        </p>
      </div>

      {/* Remaining content */}
      <div className="px-5 pt-6 space-y-6">
        {/* Hero cards */}
        <div className="space-y-3">
          {/* Total Balance */}
          <div className="bg-muted rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center">
                <Wallet size={16} className="text-[#414188] dark:text-[#9fabfc]" />
              </span>
              <p className="text-sm font-medium text-muted-foreground dark:text-white">Total Balance</p>
            </div>
            {accounts.length > 0 ? (
              <>
                <AmountText amount={totalBalance} size="lg" />
                <p className="text-xs text-muted-foreground mt-1">
                  Across {accounts.length} account{accounts.length !== 1 ? "s" : ""}
                </p>
              </>
            ) : (
              <Link
                href="/settings/accounts"
                className="flex items-center gap-1 text-sm text-[#414188] dark:text-[#9fabfc] font-medium mt-1"
              >
                Add your accounts
                <ChevronRight size={14} />
              </Link>
            )}
          </div>

          {/* To Spend + Saved side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-8 h-8 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center">
                  <BadgeDollarSign size={16} className="text-[#414188] dark:text-[#9fabfc]" />
                </span>
                <p className="text-xs font-medium text-muted-foreground dark:text-white">To Spend</p>
              </div>
              {allocation ? (
                <AmountText amount={toSpendRemaining} size="md" />
              ) : (
                <Link
                  href="/settings/allocation"
                  className="flex items-center gap-1 text-xs text-[#414188] dark:text-[#9fabfc] font-medium"
                >
                  Set up <ChevronRight size={12} />
                </Link>
              )}
            </div>

            <div className="bg-muted rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-8 h-8 rounded-xl bg-positive/10 flex items-center justify-center">
                  <PiggyBank size={16} className="text-positive" />
                </span>
                <p className="text-xs font-medium text-muted-foreground dark:text-white">Saved</p>
              </div>
              {allocation ? (
                <AmountText amount={toSaveRemaining} size="md" variant="positive" />
              ) : (
                <Link
                  href="/settings/allocation"
                  className="flex items-center gap-1 text-xs text-[#414188] dark:text-[#9fabfc] font-medium"
                >
                  Set up <ChevronRight size={12} />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Export / Import Section */}
        <div className="border-t border-border pt-6 space-y-3">
          <p className="text-xs font-medium text-muted-foreground">Local Data Backup</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={async () => { await exportData(); }}
            >
              <Download size={14} className="mr-2" />
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={importing}
              onClick={() => importRef.current?.click()}
            >
              <Upload size={14} className="mr-2" />
              {importing ? "Importing..." : "Import"}
            </Button>
          </div>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setImporting(true);
              try {
                await importData(file);
                window.location.reload();
              } catch {
                alert("Failed to import. Make sure it's a valid Rocky-Fi backup file.");
              } finally {
                setImporting(false);
                e.target.value = "";
              }
            }}
          />
        </div>

        {/* Sync / Auth Section */}
        <div className="border-t border-border pt-6 space-y-3">
          {user ? (
            <>
              {/* Signed in state */}
              <div className="space-y-3">
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cloud size={16} className="text-primary" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{user.email}</p>
                        {lastSyncedAt && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Last synced {new Date(lastSyncedAt).toLocaleTimeString()}
                          </p>
                        )}
                      </div>
                    </div>
                    {isSyncing && <RefreshCw size={16} className="text-primary animate-spin" />}
                  </div>
                </div>

                {syncError && (
                  <div className="bg-negative-subtle rounded-lg p-3">
                    <p className="text-xs font-medium text-negative">{syncError}</p>
                  </div>
                )}

                <Button
                  onClick={syncNow}
                  disabled={isSyncing}
                  className="w-full bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                  size="sm"
                >
                  {isSyncing ? "Syncing..." : "Sync Now"}
                </Button>

                <Button
                  onClick={signOut}
                  variant="outline"
                  className="w-full"
                  size="sm"
                >
                  <LogOut size={14} className="mr-2" />
                  Sign Out
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Not signed in state */}
              <div className="bg-accent-pop/10 rounded-lg p-3 mb-2">
                <p className="text-sm font-medium text-foreground">Sync across devices</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Sign in to access your finances from anywhere
                </p>
              </div>
              <Button
                onClick={() => router.push("/login")}
                className="w-full bg-[#414188] dark:bg-[#9fabfc] text-white dark:text-[#1a1a3e] hover:opacity-90"
                size="sm"
              >
                <Cloud size={14} className="mr-2" />
                Sign in with Google
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
