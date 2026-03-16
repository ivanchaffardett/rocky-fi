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
  const boxSize = size === "sm" ? "w-8 h-8 text-sm" : "w-10 h-10 text-lg";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <span
        className={`${boxSize} rounded-xl shrink-0 flex items-center justify-center`}
        style={{ backgroundColor: `${color}20` }}
      >
        {icon ?? <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />}
      </span>
      <span className={`${textSize} font-medium text-foreground truncate`}>
        {name}
      </span>
    </span>
  );
}
