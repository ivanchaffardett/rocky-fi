export type AllocationMode = "percentage" | "fixed";

export interface Allocation {
  id?: number;
  toSaveAmount: number;
  toSpendAmount: number;
  mode: AllocationMode;
  percentage?: number; // only when mode === "percentage", 0–100
  updatedAt?: string;
}
