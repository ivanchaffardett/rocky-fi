"use client";

import { useState, useEffect, useCallback } from "react";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import { getBillingCycleRange, formatDateISO } from "@/lib/utils/dates";
import type { Expense } from "@/lib/types";

export function useExpenses(cutoffDay?: number) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const loadExpenses = useCallback(async () => {
    try {
      if (cutoffDay === undefined) {
        const all = await expenseRepository.getAll();
        setExpenses(all);
      } else {
        const { start, end } = getBillingCycleRange(cutoffDay);
        const cycleExpenses = await expenseRepository.getByMonth(
          formatDateISO(start),
          formatDateISO(end)
        );
        setExpenses(cycleExpenses);
      }
    } finally {
      setLoading(false);
    }
  }, [cutoffDay]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  async function addExpense(data: Omit<Expense, "id">): Promise<Expense> {
    const created = await expenseRepository.add(data);
    setExpenses((prev) => [...prev, created]);
    return created;
  }

  async function updateExpense(id: number, data: Partial<Expense>): Promise<void> {
    const updated = await expenseRepository.update(id, data);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
  }

  async function removeExpense(id: number): Promise<void> {
    await expenseRepository.remove(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  return { expenses, loading, addExpense, updateExpense, removeExpense, reload: loadExpenses };
}
