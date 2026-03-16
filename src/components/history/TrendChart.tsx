"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useCurrency } from "@/lib/context/currency.context";
import type { CycleTrend } from "@/lib/hooks/history/useHistory";

interface TrendChartProps {
  data: CycleTrend[];
  /** Index in `data` (oldest→newest) that is currently selected */
  selectedBarIndex: number;
}

const COLOR_SELECTED = "#3b82f6";
const COLOR_DEFAULT = "#94a3b8";

export function TrendChart({ data, selectedBarIndex }: TrendChartProps) {
  const { format } = useCurrency();

  if (data.every((d) => d.spent === 0)) {
    return (
      <div className="bg-card rounded-2xl p-4 shadow-sm">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Spending trend
        </h2>
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">No spending recorded yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Spending trend
      </h2>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barSize={28} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <XAxis
            dataKey="shortLabel"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v === 0 ? "0" : (v / 1000).toFixed(0) + "k"}`}
          />
          <Tooltip
            formatter={(value: number) => [format(value), "Spent"]}
            labelFormatter={(label, payload) => payload?.[0]?.payload?.label ?? label}
            contentStyle={{
              borderRadius: "12px",
              border: "none",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              fontSize: "12px",
            }}
            cursor={{ fill: "transparent" }}
          />
          <Bar dataKey="spent" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={i === selectedBarIndex ? COLOR_SELECTED : COLOR_DEFAULT}
                opacity={i === selectedBarIndex ? 1 : 0.45}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
