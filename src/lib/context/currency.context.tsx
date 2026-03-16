"use client";

import { createContext, useContext } from "react";
import { formatCurrency } from "@/lib/utils/currency";
import type { Currency } from "@/lib/types";

const SYMBOL: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
};

const LOCALE: Record<Currency, string> = {
  USD: "en-US",
  EUR: "en-US", // consistent number formatting; symbol is set by Intl
};

interface CurrencyContextValue {
  currency: Currency;
  symbol: string;
  format: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "USD",
  symbol: "$",
  format: (amount) => formatCurrency(amount, "en-US", "USD"),
});

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: Currency;
  children: React.ReactNode;
}) {
  const value: CurrencyContextValue = {
    currency,
    symbol: SYMBOL[currency],
    format: (amount) => formatCurrency(amount, LOCALE[currency], currency),
  };
  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
