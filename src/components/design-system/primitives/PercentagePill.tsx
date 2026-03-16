interface PercentagePillProps {
  value: number;
  className?: string;
}

export function PercentagePill({ value, className = "" }: PercentagePillProps) {
  const bg =
    value >= 100
      ? "bg-negative text-negative-foreground"
      : value >= 75
        ? "bg-warning text-warning-foreground"
        : "bg-primary text-primary-foreground";

  return (
    <span
      className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${bg} ${className}`}
    >
      {Math.round(value)}%
    </span>
  );
}
