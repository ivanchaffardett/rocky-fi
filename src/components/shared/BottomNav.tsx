"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Receipt, Wallet, BarChart3, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/budget", label: "Budget", icon: Wallet },
  { href: "/history", label: "Statistic", icon: BarChart3 },
  { href: "/settings", label: "Setting", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-pb">
      <div className="w-full rounded-t-[2rem] bg-[#e9e9e9] dark:bg-[#2a2a2a] backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        <div className="flex items-center justify-around px-2 py-4 relative">
          {navItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;

            const isCenterButton = item.href === "/budget";

            if (isCenterButton) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center -mt-7"
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg text-white transition-transform hover:scale-105"
                    style={{
                      background: "linear-gradient(135deg, #009688 0%, #4CAF50 100%)",
                    }}
                  >
                    <Icon size={24} strokeWidth={1.8} />
                  </div>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-1 px-3 py-1.5 transition-colors"
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2 : 1.5}
                  className={
                    isActive
                      ? "text-[#4CAF50]"
                      : "text-muted-foreground hover:text-foreground"
                  }
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
