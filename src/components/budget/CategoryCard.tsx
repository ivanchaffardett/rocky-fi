import { CategoryBadge } from "@/components/design-system/primitives/CategoryBadge";
import { useCurrency } from "@/lib/context/currency.context";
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
      {/* Top row: badge + type pill */}
      <div className="flex items-center justify-between gap-2">
        <CategoryBadge
          name={category.name}
          color={category.color}
          icon={category.icon}
        />
        <span
          className={`text-xs font-medium rounded-full px-2.5 py-0.5 shrink-0 ${
            category.type === "fixed"
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {category.type === "fixed" ? "Fixed" : "Dynamic"}
        </span>
      </div>

      {/* Limit row */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-base font-semibold text-foreground">
          {format(category.limit)}
        </span>
        <span className="text-xs text-muted-foreground">/ cycle</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-1 border-t border-border">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(category.id!)}
          className="text-xs font-medium text-negative hover:text-negative/80 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
