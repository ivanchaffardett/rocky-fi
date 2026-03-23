import { db } from "@/lib/db/schema";
import type { ExchangeRate } from "@/lib/types";
import type { IExchangeRateRepository } from "@/lib/repositories/exchange-rate/exchange-rate.repository";

export const exchangeRateRepository: IExchangeRateRepository = {
  async getAll(): Promise<ExchangeRate[]> {
    return db.exchangeRates.toArray();
  },

  async getRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | undefined> {
    return db.exchangeRates
      .where("[fromCurrency+toCurrency]")
      .equals([fromCurrency, toCurrency])
      .first();
  },

  async save(data: Omit<ExchangeRate, "id">): Promise<ExchangeRate> {
    // Upsert: update existing rate for this currency pair, or create new
    const existing = await exchangeRateRepository.getRate(
      data.fromCurrency,
      data.toCurrency
    );
    if (existing?.id !== undefined) {
      await db.exchangeRates.update(existing.id, data);
      return { ...existing, ...data };
    }
    const id = await db.exchangeRates.add(data as ExchangeRate);
    return { ...data, id };
  },

  async remove(id: number): Promise<void> {
    await db.exchangeRates.delete(id);
  },
};
