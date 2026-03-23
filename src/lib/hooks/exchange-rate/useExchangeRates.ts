"use client";

import { useState, useEffect, useCallback } from "react";
import { exchangeRateRepository } from "@/lib/db/exchange-rate/exchange-rate.repository";
import type { ExchangeRate, Account } from "@/lib/types";

export function useExchangeRates() {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRates = useCallback(async () => {
    try {
      const all = await exchangeRateRepository.getAll();
      setRates(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  async function saveRate(data: Omit<ExchangeRate, "id">): Promise<void> {
    const saved = await exchangeRateRepository.save(data);
    setRates((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.fromCurrency === data.fromCurrency &&
          r.toCurrency === data.toCurrency
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
  }

  async function removeRate(id: number): Promise<void> {
    await exchangeRateRepository.remove(id);
    setRates((prev) => prev.filter((r) => r.id !== id));
  }

  /** Convert an amount from one currency to another using loaded rates */
  function convert(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): number {
    if (fromCurrency === toCurrency) return amount;
    const rate = rates.find(
      (r) => r.fromCurrency === fromCurrency && r.toCurrency === toCurrency
    );
    if (rate) return amount * rate.rate;
    // Try reverse rate
    const reverse = rates.find(
      (r) => r.fromCurrency === toCurrency && r.toCurrency === fromCurrency
    );
    if (reverse && reverse.rate !== 0) return amount / reverse.rate;
    return amount; // No rate found — return unconverted
  }

  /** Sum all account balances converted to a primary currency */
  function getTotalBalance(accounts: Account[], primaryCurrency: string): number {
    return accounts.reduce(
      (sum, a) => sum + convert(a.balance, a.currency, primaryCurrency),
      0
    );
  }

  return { rates, loading, saveRate, removeRate, convert, getTotalBalance, reload: loadRates };
}
