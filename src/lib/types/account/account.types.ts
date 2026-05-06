export type AccountType = "bank" | "cash" | "other";

export interface Account {
  id?: number;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  updatedAt: string; // ISO date string
  deletedAt?: string;
  synced?: boolean;
}

export interface AccountHistory {
  id?: number;
  accountId: number;
  balance: number;
  date: string; // ISO date string
  updatedAt?: string;
  deletedAt?: string;
  synced?: boolean;
}
