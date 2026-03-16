interface CategoryBadgeProps {
  name: string;
  color?: string;
  icon?: string;
  size?: "sm" | "md";
}

export function CategoryBadge({
  name,
  color = "#94a3b8",
  icon,
  size = "md",
}: CategoryBadgeProps) {
  const dotSize = size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <span className="flex items-center gap-2 min-w-0">
      <span
        className={`${dotSize} rounded-full shrink-0`}
        style={{ backgroundColor: color }}
      />
      {icon && <span className="text-base leading-none">{icon}</span>}
      <span className={`${textSize} font-medium text-foreground truncate`}>
        {name}
      </span>
    </span>
  );
}
