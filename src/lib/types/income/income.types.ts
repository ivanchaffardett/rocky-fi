export interface Income {
  id?: number;
  amount: number;
  description: string;
  date: string; // ISO date string
  synced?: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
}
