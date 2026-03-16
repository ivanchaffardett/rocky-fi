"use client";

import { useState, useEffect } from "react";
import { budgetRepository } from "@/lib/db/budget/budget.repository";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import type { Category } from "@/lib/types";

export function useBudget() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    budgetRepository.getAll().then((all) => {
      setCategories(all);
      setLoading(false);
    });
  }, []);

  async function addCategory(data: Omit<Category, "id">) {
    const created = await budgetRepository.add(data);
    setCategories((prev) => [...prev, created]);
  }

  async function updateCategory(id: number, data: Partial<Category>) {
    const updated = await budgetRepository.update(id, data);
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
  }

  async function removeCategory(id: number) {
    await Promise.all([
      budgetRepository.remove(id),
      expenseRepository.removeByCategoryId(id),
    ]);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  return { categories, loading, addCategory, updateCategory, removeCategory };
}
