interface SegmentedBarProps {
  /** Usage percentage 0–100+ */
  value: number;
  /** Total number of segments to render */
  segments?: number;
  /** Override color variant; auto-detected from value when omitted */
  variant?: "primary" | "positive" | "warning" | "negative";
  className?: string;
}

const VARIANT_CLASSES = {
  primary: "bg-[#c6a5ff]",
  positive: "bg-positive",
  warning: "bg-warning",
  negative: "bg-negative",
};

function autoVariant(value: number): "primary" | "positive" | "warning" | "negative" {
  if (value >= 100) return "negative";
  if (value >= 75) return "warning";
  return "primary";
}

export function SegmentedBar({
  value,
  segments = 40,
  variant,
  className = "",
}: SegmentedBarProps) {
  const resolved = variant ?? autoVariant(value);
  const filledCount = Math.round((Math.min(value, 100) / 100) * segments);

  return (
    <div
      className={`flex items-end gap-[2px] w-full ${className}`}
      role="progressbar"
      aria-valuenow={Math.min(value, 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {Array.from({ length: segments }, (_, i) => {
        const isFilled = i < filledCount;
        // Gradient: opacity ramps from 0.3 → 1.0 across filled segments
        const opacity = isFilled && filledCount > 1
          ? 0.3 + (i / (filledCount - 1)) * 0.7
          : isFilled ? 1 : undefined;

        return (
          <div
            key={i}
            className={`flex-1 rounded-md transition-colors duration-200 ${
              isFilled ? VARIANT_CLASSES[resolved] : "bg-muted-foreground/15"
            }`}
            style={{
              height: "32px",
              opacity,
            }}
          />
        );
      })}
    </div>
  );
}
