"use client";

import { useState, useEffect, useCallback } from "react";
import { incomeRepository } from "@/lib/db/income/income.repository";
import { getBillingCycleRange, formatDateISO } from "@/lib/utils/dates";
import type { Income } from "@/lib/types";

export function useIncome(billingCutoffDay: number | undefined) {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (billingCutoffDay === undefined) return;
    const { start, end } = getBillingCycleRange(billingCutoffDay);
    const data = await incomeRepository.getByMonth(
      formatDateISO(start),
      formatDateISO(end)
    );
    setIncomes(data);
    setLoading(false);
  }, [billingCutoffDay]);

  useEffect(() => {
    load();
  }, [load]);

  async function addIncome(amount: number, description: string) {
    await incomeRepository.add({
      amount,
      description,
      date: formatDateISO(new Date()),
      synced: false,
      createdAt: new Date().toISOString(),
    });
    await load();
  }

  async function removeIncome(id: number) {
    await incomeRepository.remove(id);
    await load();
  }

  const total = incomes.reduce((sum, i) => sum + i.amount, 0);

  return { incomes, loading, total, addIncome, removeIncome };
}
