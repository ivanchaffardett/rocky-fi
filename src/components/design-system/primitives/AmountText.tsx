import { useCurrency } from "@/lib/context/currency.context";

interface AmountTextProps {
  amount: number;
  variant?: "default" | "positive" | "negative" | "warning";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const variantClasses: Record<NonNullable<AmountTextProps["variant"]>, string> = {
  default: "text-foreground",
  positive: "text-positive",
  negative: "text-negative",
  warning: "text-warning",
};

const sizeClasses: Record<NonNullable<AmountTextProps["size"]>, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl font-semibold",
};

export function AmountText({
  amount,
  variant = "default",
  size = "md",
  className = "",
}: AmountTextProps) {
  const { format } = useCurrency();
  return (
    <span className={`font-medium tabular-nums ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}>
      {format(amount)}
    </span>
  );
}
