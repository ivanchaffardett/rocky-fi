import { AlertCircle, Lightbulb } from "lucide-react";
import type { Alert } from "@/lib/hooks/dashboard/useAlerts";

interface SmartAlertsProps {
  alerts: Alert[];
}

export function SmartAlerts({ alerts }: SmartAlertsProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`rounded-2xl px-4 py-3 flex items-center gap-3 ${
            alert.severity === "danger"
              ? "bg-negative-subtle"
              : "bg-accent-pop"
          }`}
        >
          <span className="shrink-0">
            {alert.severity === "danger"
              ? <AlertCircle size={20} className="text-negative" />
              : <Lightbulb size={20} className="text-foreground" />
            }
          </span>
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${
              alert.severity === "danger" ? "text-negative" : "text-foreground"
            }`}>
              {alert.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
