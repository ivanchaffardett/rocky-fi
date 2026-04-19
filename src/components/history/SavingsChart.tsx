"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { SavingsBucket } from "@/lib/types";

interface SavingsChartProps {
  actualSavings: number;
  savingsGoal: number;
  buckets: SavingsBucket[];
  currency: string;
}

const BUCKET_COLORS = [
  "#414188",
  "#9fabfc",
  "#cdf49d",
  "#f5d9f7",
  "#d4bfff",
  "#19aea0",
  "#cc8fd4",
  "#9d7fee",
];

const UNALLOCATED_COLOR = "#e2e8f0";

export function SavingsChart({ actualSavings, savingsGoal, buckets, currency }: SavingsChartProps) {
  const symbol = currency === "EUR" ? "€" : "$";
  const fmt = (n: number) =>
    `${symbol}${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const progressPercent = savingsGoal > 0
    ? Math.min(100, Math.round((actualSavings / savingsGoal) * 100))
    : 0;
  const isOnTrack = actualSavings >= savingsGoal;

  // ── Donut 1: Goal progress ─────────────────────────────────
  const goalData = [
    { name: "Saved", value: Math.min(actualSavings, savingsGoal) },
    { name: "Remaining", value: Math.max(0, savingsGoal - actualSavings) },
  ];

  // ── Donut 2: Bucket breakdown ──────────────────────────────
  const totalBucketed = buckets.reduce((s, b) => s + b.amount, 0);
  const unallocated = Math.max(0, actualSavings - totalBucketed);

  const bucketData: { name: string; value: number }[] = [
    ...buckets.map((b) => ({ name: b.name, value: b.amount })),
    ...(unallocated > 0 ? [{ name: "Unallocated", value: unallocated }] : []),
  ].filter((d) => d.value > 0);

  const hasBuckets = buckets.length > 0;

  return (
    <div className="space-y-4">
      {/* Donut charts row */}
      <div className={`grid gap-4 ${hasBuckets ? "grid-cols-2" : "grid-cols-1"}`}>
        {/* Goal progress donut */}
        <div className="bg-muted rounded-2xl p-4 flex flex-col items-center">
          <p className="text-xs font-medium text-muted-foreground mb-2">Savings Goal</p>
          <div className="relative w-28 h-28">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={goalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={52}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  strokeWidth={0}
                >
                  <Cell fill={isOnTrack ? "#cdf49d" : "#414188"} />
                  <Cell fill="#e2e8f0" opacity={0.4} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold text-foreground">{progressPercent}%</span>
            </div>
          </div>
          <div className="mt-2 text-center space-y-0.5">
            <p className="text-sm font-semibold text-foreground">{fmt(actualSavings)}</p>
            <p className="text-xs text-muted-foreground">of {fmt(savingsGoal)} goal</p>
          </div>
          <span className={`mt-2 text-xs font-medium px-2 py-0.5 rounded-full ${
            isOnTrack
              ? "bg-positive/10 text-positive"
              : "bg-[#414188]/10 text-[#414188] dark:bg-[#9fabfc]/10 dark:text-[#9fabfc]"
          }`}>
            {isOnTrack ? "On track ✓" : `${fmt(savingsGoal - actualSavings)} to go`}
          </span>
        </div>

        {/* Bucket breakdown donut */}
        {hasBuckets && bucketData.length > 0 && (
          <div className="bg-muted rounded-2xl p-4 flex flex-col items-center">
            <p className="text-xs font-medium text-muted-foreground mb-2">Allocation</p>
            <div className="relative w-28 h-28">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={bucketData}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={52}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="transparent"
                  >
                    {bucketData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={_.name === "Unallocated" ? UNALLOCATED_COLOR : BUCKET_COLORS[i % BUCKET_COLORS.length]}
                        opacity={_.name === "Unallocated" ? 0.4 : 1}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [fmt(Number(value ?? 0)), ""]}
                    contentStyle={{ fontSize: 11, borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-foreground">{buckets.length}
                  <span className="block text-muted-foreground font-normal">buckets</span>
                </span>
              </div>
            </div>
            {/* Legend */}
            <div className="mt-2 w-full space-y-1">
              {bucketData.map((b, i) => (
                <div key={b.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: b.name === "Unallocated"
                          ? UNALLOCATED_COLOR
                          : BUCKET_COLORS[i % BUCKET_COLORS.length],
                        opacity: b.name === "Unallocated" ? 0.5 : 1,
                      }}
                    />
                    <span className="text-xs text-muted-foreground truncate max-w-[70px]">{b.name}</span>
                  </div>
                  <span className="text-xs font-medium text-foreground">{fmt(b.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
