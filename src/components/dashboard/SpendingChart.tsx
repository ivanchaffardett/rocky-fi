"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { CategorySpending } from "@/lib/utils/calculations";

interface SpendingChartProps {
  breakdown: CategorySpending[];
}

const DEFAULT_COLOR = "#94a3b8";

export function SpendingChart({ breakdown }: SpendingChartProps) {
  const data = breakdown.filter((item) => item.spent > 0);

  if (data.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-4 shadow-sm">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Spending breakdown
        </h2>
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">No spending recorded yet.</p>
        </div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: `${item.category.icon ?? ""} ${item.category.name}`.trim(),
    value: item.spent,
    color: item.category.color ?? DEFAULT_COLOR,
  }));

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Spending breakdown
      </h2>

      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) =>
              value.toLocaleString("en-US", { style: "currency", currency: "USD" })
            }
            contentStyle={{
              borderRadius: "12px",
              border: "none",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              fontSize: "12px",
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ fontSize: "11px" }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
