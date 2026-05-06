import { db } from "@/lib/db/schema";
import type { ExchangeRate } from "@/lib/types";
import type { IExchangeRateRepository } from "@/lib/repositories/exchange-rate/exchange-rate.repository";

export const exchangeRateRepository: IExchangeRateRepository = {
  async getAll(): Promise<ExchangeRate[]> {
    return db.exchangeRates.filter((r) => !r.deletedAt).toArray();
  },

  async getRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | undefined> {
    const result = await db.exchangeRates
      .where("[fromCurrency+toCurrency]")
      .equals([fromCurrency, toCurrency])
      .first();
    return result && !result.deletedAt ? result : undefined;
  },

  async save(data: Omit<ExchangeRate, "id">): Promise<ExchangeRate> {
    const now = new Date().toISOString();
    const withMeta = { ...data, updatedAt: now, synced: false };
    const existing = await exchangeRateRepository.getRate(
      data.fromCurrency,
      data.toCurrency
    );
    if (existing?.id !== undefined) {
      await db.exchangeRates.update(existing.id, withMeta);
      return { ...existing, ...withMeta };
    }
    const id = await db.exchangeRates.add(withMeta as ExchangeRate);
    return { ...withMeta, id };
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.exchangeRates.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },
};
