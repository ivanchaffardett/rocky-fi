"use client";

import { useEffect } from "react";
import { useProfile } from "@/lib/hooks/profile/useProfile";
import { seedFixedExpenses } from "@/lib/db/fixed-expenses/fixed-expenses";
import { BottomNav } from "@/components/shared/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile } = useProfile();

  useEffect(() => {
    if (profile?.billingCutoffDay) {
      seedFixedExpenses(profile.billingCutoffDay);
    }
  }, [profile?.billingCutoffDay]);

  return (
    <>
      {children}
      <BottomNav />
    </>
  );
}
