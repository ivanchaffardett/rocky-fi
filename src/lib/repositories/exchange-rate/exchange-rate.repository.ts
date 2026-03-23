import type { ExchangeRate } from "@/lib/types";

export interface IExchangeRateRepository {
  getAll(): Promise<ExchangeRate[]>;
  getRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | undefined>;
  save(data: Omit<ExchangeRate, "id">): Promise<ExchangeRate>;
  remove(id: number): Promise<void>;
}
