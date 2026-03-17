import { CreditCard, Landmark, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const actions: { icon: LucideIcon; label: string }[] = [
  { icon: CreditCard, label: "Payment" },
  { icon: Landmark, label: "Withdraw" },
  { icon: TrendingUp, label: "Investment" },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {actions.map(({ icon: Icon, label }) => (
        <button
          key={label}
          type="button"
          className="flex flex-col items-center gap-1.5 bg-muted rounded-lg py-3"
        >
          <Icon size={24} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{label}</span>
        </button>
      ))}
    </div>
  );
}
