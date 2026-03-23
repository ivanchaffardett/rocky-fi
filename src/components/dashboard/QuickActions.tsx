import { BanknoteArrowDown, BanknoteArrowUp, FileSpreadsheet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const actions: { icon: LucideIcon; label: string }[] = [
  { icon: BanknoteArrowDown, label: "Expense" },
  { icon: BanknoteArrowUp, label: "Income" },
  { icon: FileSpreadsheet, label: "Import" },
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
