export interface SavingsBucket {
  id?: number;
  name: string;
  amount: number;
  updatedAt?: string;
  deletedAt?: string;
  synced?: boolean;
}
