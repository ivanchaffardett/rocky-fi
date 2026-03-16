import { CreditCard, Landmark, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const actions: { icon: LucideIcon; label: string }[] = [
  { icon: CreditCard, label: "Payment" },
  { icon: Landmark, label: "Withdraw" },
  { icon: TrendingUp, label: "Investment" },
];

export function QuickActions() {
  return (
    <div className="flex items-center justify-center gap-3">
      {actions.map(({ icon: Icon, label }) => (
        <button
          key={label}
          type="button"
          className="flex items-center gap-2 bg-muted rounded-lg px-4 py-3"
        >
          <Icon size={18} className="text-muted-foreground" />
          <span className="text-xs font-medium text-foreground">{label}</span>
        </button>
      ))}
    </div>
  );
}
