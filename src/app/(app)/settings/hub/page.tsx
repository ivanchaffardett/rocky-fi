"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Landmark,
  PieChart,
  ArrowLeftRight,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    href: "/settings/profile",
    label: "Financial Profile",
    description: "Income, savings goal & billing cycle",
    icon: User,
  },
  {
    href: "/settings/accounts",
    label: "Account Management",
    description: "Bank accounts & cash balances",
    icon: Landmark,
  },
  {
    href: "/settings/allocation",
    label: "Allocation & Savings",
    description: "To Save / To Spend split & buckets",
    icon: PieChart,
  },
  {
    href: "/settings/exchange-rates",
    label: "Exchange Rates",
    description: "Currency conversion rates",
    icon: ArrowLeftRight,
  },
];

export default function SettingsHubPage() {
  const router = useRouter();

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
              Rocky-Fi
            </p>
            <h1 className="text-2xl font-bold text-[#414188] dark:text-white mt-0.5">
              Settings
            </h1>
          </div>
        </header>
      </div>

      {/* Content card */}
      <div className="bg-background rounded-t-[3rem] -mt-8 relative z-10 shadow-[0_-8px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)] px-5 pt-8 pb-6">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-4 bg-muted rounded-2xl px-4 py-4 transition-colors hover:bg-muted/80 active:bg-muted/60"
              >
                <span className="w-10 h-10 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-[#414188] dark:text-[#9fabfc]" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <ChevronRight size={18} className="text-muted-foreground shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
