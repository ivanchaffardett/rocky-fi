import { budgetRepository } from "@/lib/db/budget/budget.repository";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import { getBillingCycleRange, formatDateISO } from "@/lib/utils/dates";

/**
 * Seeds one Expense record per fixed category for the current billing cycle.
 * Safe to call on every app load — idempotent, skips categories that already
 * have an expense in the current cycle.
 */
export async function seedFixedExpenses(cutoffDay: number): Promise<void> {
  const { start, end } = getBillingCycleRange(cutoffDay);
  const startISO = formatDateISO(start);
  const endISO = formatDateISO(end);

  const [cycleExpenses, allCategories] = await Promise.all([
    expenseRepository.getByMonth(startISO, endISO),
    budgetRepository.getAll(),
  ]);

  const fixedCategories = allCategories.filter((c) => c.type === "fixed");
  const seededCategoryIds = new Set(cycleExpenses.map((e) => e.categoryId));

  await Promise.all(
    fixedCategories
      .filter((c) => c.id !== undefined && !seededCategoryIds.has(c.id!))
      .map((c) =>
        expenseRepository.add({
          categoryId: c.id!,
          amount: c.limit,
          description: c.name,
          date: startISO,
          type: "fixed",
          synced: false,
          createdAt: new Date().toISOString(),
        })
      )
  );
}
