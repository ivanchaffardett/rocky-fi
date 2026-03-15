interface ProgressBarProps {
  value: number; // 0–100+
  className?: string;
}

export function ProgressBar({ value, className = "" }: ProgressBarProps) {
  const clamped = Math.min(value, 100);

  const fillColor =
    value >= 100
      ? "bg-negative"
      : value >= 75
        ? "bg-warning"
        : "bg-positive";

  return (
    <div className={`w-full h-1.5 bg-muted rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
