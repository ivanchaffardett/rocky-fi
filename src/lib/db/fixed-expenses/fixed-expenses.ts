import { budgetRepository } from "@/lib/db/budget/budget.repository";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import { getBillingCycleRange, formatDateISO } from "@/lib/utils/dates";

/**
 * Syncs fixed expenses with budget categories for the current billing cycle.
 * - Creates missing fixed expenses
 * - Updates amount/description if category limit or name changed
 * Safe to call on every app load and after category edits — idempotent.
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

  // Map existing fixed expenses by categoryId for quick lookup
  const expenseByCategoryId = new Map(
    cycleExpenses
      .filter((e) => e.type === "fixed")
      .map((e) => [e.categoryId, e])
  );

  await Promise.all(
    fixedCategories
      .filter((c) => c.id !== undefined)
      .map(async (c) => {
        const existing = expenseByCategoryId.get(c.id!);
        if (!existing) {
          // Create missing fixed expense
          await expenseRepository.add({
            categoryId: c.id!,
            amount: c.limit,
            description: c.name,
            date: startISO,
            type: "fixed",
            synced: false,
            createdAt: new Date().toISOString(),
          });
        } else if (existing.amount !== c.limit || existing.description !== c.name) {
          // Update if category limit or name changed
          await expenseRepository.update(existing.id!, {
            amount: c.limit,
            description: c.name,
            synced: false,
          });
        }
      })
  );
}
