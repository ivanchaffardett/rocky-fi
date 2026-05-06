export type CategoryType = "fixed" | "dynamic";

export interface Category {
  id?: number;
  name: string;
  type: CategoryType;
  limit: number; // monthly spending limit
  color?: string;
  icon?: string;
  updatedAt?: string;
  deletedAt?: string;
  synced?: boolean;
}

export interface MonthSummary {
  month: string; // "YYYY-MM"
  totalSpent: number;
  totalSaved: number;
  categories: Array<{
    categoryId: number;
    name: string;
    spent: number;
    limit: number;
  }>;
}
