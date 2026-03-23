"use client";

import type { Account } from "@/lib/types";
import { Landmark, Banknote, CircleDollarSign, Pencil, Trash2 } from "lucide-react";

const typeIcons: Record<Account["type"], typeof Landmark> = {
  bank: Landmark,
  cash: Banknote,
  other: CircleDollarSign,
};

const typeLabels: Record<Account["type"], string> = {
  bank: "Bank",
  cash: "Cash",
  other: "Other",
};

interface AccountCardProps {
  account: Account;
  onEdit: (account: Account) => void;
  onUpdateBalance: (account: Account) => void;
  onDelete: (id: number) => void;
}

export function AccountCard({ account, onEdit, onUpdateBalance, onDelete }: AccountCardProps) {
  const Icon = typeIcons[account.type];
  const symbol = account.currency === "EUR" ? "€" : "$";

  const updatedLabel = (() => {
    const d = new Date(account.updatedAt);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays === 0) return "Updated today";
    if (diffDays === 1) return "Updated yesterday";
    return `Updated ${diffDays}d ago`;
  })();

  return (
    <div className="bg-muted rounded-2xl p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#414188]/10 dark:bg-[#9fabfc]/10 flex items-center justify-center shrink-0">
            <Icon size={20} className="text-[#414188] dark:text-[#9fabfc]" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">{account.name}</p>
            <p className="text-xs text-muted-foreground">{typeLabels[account.type]} · {account.currency}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(account)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Edit account"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDelete(account.id!)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-negative transition-colors"
            aria-label="Delete account"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <p className="text-2xl font-medium tabular-nums text-foreground">
          {symbol}{account.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <button
          onClick={() => onUpdateBalance(account)}
          className="text-xs font-medium text-[#414188] dark:text-[#9fabfc] hover:underline"
        >
          Update balance
        </button>
      </div>

      <p className="text-xs text-muted-foreground mt-1">{updatedLabel}</p>
    </div>
  );
}
