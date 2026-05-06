export interface ExchangeRate {
  id?: number;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  updatedAt: string; // ISO date string
  deletedAt?: string;
  synced?: boolean;
}
