"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Home, Receipt, Wallet, BarChart3, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/budget", label: "Budget", icon: Wallet },
  { href: "/history", label: "Statistic", icon: BarChart3 },
  { href: "/settings", label: "Setting", icon: Settings },
];

const GRADIENT = "linear-gradient(135deg, #ddff8b 0%, rgb(72, 159, 76) 100%)";

export function BottomNav() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-pb">
      <div
        className="w-full rounded-t-[2.5rem] backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.15)]"
        style={{ background: isDark ? "#2a2a2a" : "#3a3a3a" }}
      >
        <div className="flex items-center justify-around px-4 py-5 relative">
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
                  className="flex flex-col items-center -mt-10"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                    style={{ background: GRADIENT }}
                  >
                    <Icon size={28} strokeWidth={1.8} className="text-white" />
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
                  size={26}
                  strokeWidth={isActive ? 2 : 1.5}
                  style={{ color: isActive ? "#cdf49d" : "#ffffff" }}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
