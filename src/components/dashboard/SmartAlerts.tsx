import { AlertCircle, Lightbulb } from "lucide-react";
import type { Alert } from "@/lib/hooks/dashboard/useAlerts";

interface SmartAlertsProps {
  alerts: Alert[];
}

const DANGER_COLOR = "rgb(251, 32, 70)";
const WARNING_BAR_COLOR = "oklch(0.75 0.25 134.03)";

export function SmartAlerts({ alerts }: SmartAlertsProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const isDanger = alert.severity === "danger";
        const barColor = isDanger ? DANGER_COLOR : WARNING_BAR_COLOR;

        return (
          <div
            key={alert.id}
            className={`rounded-2xl overflow-hidden relative shadow-sm ${!isDanger ? "bg-accent-pop" : ""}`}
            style={{ backgroundColor: isDanger ? "#fdf2f4" : undefined }}
          >
            {/* Left accent bar — 70% height, vertically centered */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full"
              style={{ backgroundColor: barColor, height: "70%" }}
            />

            {/* Content */}
            <div className="flex items-center gap-3 pl-5 pr-4 py-3">
              <span className="shrink-0">
                {isDanger
                  ? <AlertCircle size={20} style={{ color: DANGER_COLOR }} />
                  : <Lightbulb size={20} className="text-foreground" />
                }
              </span>
              <div className="min-w-0">
                <p
                  className="text-base font-semibold"
                  style={{ color: isDanger ? DANGER_COLOR : undefined }}
                >
                  {alert.title}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5 leading-snug">
                  {alert.message}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
