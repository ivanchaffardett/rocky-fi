import type { Alert } from "@/lib/hooks/dashboard/useAlerts";

interface SmartAlertsProps {
  alerts: Alert[];
}

export function SmartAlerts({ alerts }: SmartAlertsProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Alerts
      </h2>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`rounded-2xl px-4 py-3 flex items-start gap-3 ${
            alert.severity === "danger"
              ? "bg-negative-subtle"
              : "bg-warning-subtle"
          }`}
        >
          <span className="text-base leading-none mt-0.5">
            {alert.severity === "danger" ? "🔴" : "🟡"}
          </span>
          <div>
            <p
              className={`text-sm font-medium ${
                alert.severity === "danger" ? "text-negative" : "text-warning"
              }`}
            >
              {alert.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
