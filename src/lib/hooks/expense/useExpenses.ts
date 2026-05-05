"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import { getBillingCycleRange, formatDateISO } from "@/lib/utils/dates";
import type { Expense } from "@/lib/types";

export function useExpenses(cutoffDay?: number) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const loadIdRef = useRef(0);

  const loadExpenses = useCallback(async () => {
    const id = ++loadIdRef.current;
    try {
      let result: Expense[];
      if (cutoffDay === undefined) {
        result = await expenseRepository.getAll();
      } else {
        const { start, end } = getBillingCycleRange(cutoffDay);
        result = await expenseRepository.getByMonth(
          formatDateISO(start),
          formatDateISO(end)
        );
      }
      // Discard results from stale loads (e.g. cutoffDay changed mid-query)
      if (id === loadIdRef.current) {
        setExpenses(result);
      }
    } finally {
      if (id === loadIdRef.current) {
        setLoading(false);
      }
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
