import { Angry, Annoyed } from "lucide-react";
import type { Alert } from "@/lib/hooks/dashboard/useAlerts";

interface SmartAlertsProps {
  alerts: Alert[];
}

const DANGER_BAR_COLOR = "rgb(251, 32, 70)";
const WARNING_BAR_COLOR = "rgb(101, 204, 0)";

export function SmartAlerts({ alerts }: SmartAlertsProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const isDanger = alert.severity === "danger";
        const barColor = isDanger ? DANGER_BAR_COLOR : WARNING_BAR_COLOR;

        return (
          <div
            key={alert.id}
            className={`rounded-2xl overflow-hidden relative shadow-sm ${
              isDanger
                ? "bg-[#fdf2f4] dark:bg-[#2d0e18]"
                : "bg-[#cdf49da3] dark:bg-[#0d2a18]"
            }`}
          >
            {/* Left accent bar — 60% height, vertically centered */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full"
              style={{ backgroundColor: barColor, height: "60%" }}
            />

            {/* Content */}
            <div className="flex items-center gap-3 pl-5 pr-4 py-3">
              <span className="shrink-0">
                {isDanger
                  ? <Angry size={20} className="text-[rgb(50,50,50)] dark:text-red-400" />
                  : <Annoyed size={20} className="text-[rgb(50,50,50)] dark:text-green-400" />
                }
              </span>
              <div className="min-w-0">
                <p className={`text-base font-semibold ${
                  isDanger
                    ? "text-[rgb(50,50,50)] dark:text-red-400"
                    : "text-[rgb(50,50,50)] dark:text-green-400"
                }`}>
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
