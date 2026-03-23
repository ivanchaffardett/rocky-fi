import { useCurrency } from "@/lib/context/currency.context";

interface AmountTextProps {
  amount: number;
  variant?: "default" | "positive" | "negative" | "warning" | "savings-behind";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  centsClassName?: string;
}

const variantClasses: Record<NonNullable<AmountTextProps["variant"]>, string> = {
  default: "text-foreground",
  positive: "text-positive",
  negative: "text-negative",
  warning: "text-warning",
  "savings-behind": "text-savings-behind",
};

const sizeClasses: Record<string, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl font-medium",
};

export function AmountText({
  amount,
  variant = "default",
  size = "md",
  className = "",
  centsClassName,
}: AmountTextProps) {
  const { format } = useCurrency();

  // xl: hero-style split rendering — large whole part, muted cents
  if (size === "xl") {
    const formatted = format(amount);
    // Split at the decimal point: "$60,402.40" → "$60,402" + ".40"
    const dotIndex = formatted.lastIndexOf(".");
    const whole = dotIndex >= 0 ? formatted.slice(0, dotIndex) : formatted;
    const cents = dotIndex >= 0 ? formatted.slice(dotIndex) : "";

    return (
      <span className={`tabular-nums ${variantClasses[variant]} ${className}`}>
        <span className="text-5xl font-medium tracking-tight">{whole}</span>
        <span className={`text-3xl font-medium ${centsClassName ?? "text-muted-foreground/50"}`}>{cents}</span>
      </span>
    );
  }

  return (
    <span className={`font-medium tabular-nums ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}>
      {format(amount)}
    </span>
  );
}
