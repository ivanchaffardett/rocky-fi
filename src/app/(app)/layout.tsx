"use client";

import { useEffect } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { SyncProvider } from "@/lib/context/sync.context";
import { seedFixedExpenses } from "@/lib/db/fixed-expenses/fixed-expenses";
import { BottomNav } from "@/components/shared/BottomNav";
import { CurrencyProvider } from "@/lib/context/currency.context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile } = useProfile();

  useEffect(() => {
    if (profile?.billingCutoffDay) {
      seedFixedExpenses(profile.billingCutoffDay);
    }
  }, [profile?.billingCutoffDay]);

  return (
    <SyncProvider>
      <CurrencyProvider currency={profile?.currency ?? "USD"}>
        <main className="min-h-dvh">
          {children}
        </main>
        <BottomNav />
      </CurrencyProvider>
    </SyncProvider>
  );
}
