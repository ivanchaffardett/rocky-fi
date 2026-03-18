import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { useCurrency } from "@/lib/context/currency.context";
import { Pencil, Trash2 } from "lucide-react";
import type { Category } from "@/lib/types";

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
}

export function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
  const { format } = useCurrency();
  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm space-y-3">
      {/* Top row: badge + type pill + actions */}
      <div className="flex items-center justify-between gap-2">
        <CategoryBadge
          name={category.name}
          color={category.color}
          icon={category.icon}
        />
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-xs font-medium rounded-full px-2.5 py-0.5 ${
              category.type === "fixed"
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {category.type === "fixed" ? "Fixed" : "Dynamic"}
          </span>
          <button
            type="button"
            onClick={() => onEdit(category)}
            className="text-muted-foreground hover:text-primary transition-colors"
            aria-label="Edit category"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(category.id!)}
            className="text-muted-foreground hover:text-negative transition-colors"
            aria-label="Delete category"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Limit row */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-base font-semibold text-foreground">
          {format(category.limit)}
        </span>
        <span className="text-sm font-medium text-muted-foreground">/ cycle</span>
      </div>
    </div>
  );
}
