import { SupabaseClient } from "@supabase/supabase-js";
import { db } from "@/lib/db/schema";
import { profileRepository } from "@/lib/db/profile/profile.repository";
import { expenseRepository } from "@/lib/db/expense/expense.repository";
import type { FinancialProfile, Expense } from "@/lib/types";

/**
 * Push the user's local profile to Supabase (upsert by user_id)
 */
export async function pushProfile(
  supabase: SupabaseClient,
  userId: string,
  profile: FinancialProfile
): Promise<void> {
  const { error } = await supabase.from("profiles").upsert({
    user_id: userId,
    name: profile.name,
    net_monthly_income: profile.netMonthlyIncome,
    savings_goal_type: profile.savingsGoalType,
    savings_goal_value: profile.savingsGoalValue,
    billing_cutoff_day: profile.billingCutoffDay,
    currency: profile.currency,
  });

  if (error) {
    throw new Error(`Failed to sync profile: ${error.message}`);
  }
}

/**
 * Push all unsynced local expenses to Supabase, then mark them as synced
 */
export async function pushExpenses(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  // Query all expenses where synced !== true
  const allExpenses = await db.expenses.toArray();
  const unsyncedExpenses = allExpenses.filter((e) => e.synced !== true);

  if (unsyncedExpenses.length === 0) {
    return; // Nothing to sync
  }

  // Prepare for Supabase insert (include local_id = Dexie id)
  const expensesToSync = unsyncedExpenses.map((expense) => ({
    user_id: userId,
    local_id: expense.id,
    category_id: expense.categoryId,
    amount: expense.amount,
    description: expense.description,
    date: expense.date,
    type: expense.type,
    account_id: expense.accountId,
    source: expense.source,
  }));

  // Upsert to Supabase (on conflict, do nothing — local always wins)
  const { error } = await supabase.from("expenses").upsert(expensesToSync, {
    onConflict: "user_id,local_id",
  });

  if (error) {
    throw new Error(`Failed to sync expenses: ${error.message}`);
  }

  // Mark all synced expenses as synced in Dexie
  const ids = unsyncedExpenses.map((e) => e.id!);
  await db.expenses.bulkUpdate(
    ids.map((id) => ({
      key: id,
      changes: { synced: true },
    }))
  );
}

/**
 * Pull profile and expenses from Supabase (for new device sign-in)
 * Local data wins if records already exist
 */
export async function pullFromCloud(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  // Pull profile
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (profileError && profileError.code !== "PGRST116") {
    // PGRST116 = no rows returned
    throw new Error(`Failed to pull profile: ${profileError.message}`);
  }

  if (profileData) {
    const localProfile = await profileRepository.get();
    if (!localProfile) {
      // Only save if no local profile exists
      await profileRepository.save({
        name: profileData.name,
        netMonthlyIncome: profileData.net_monthly_income,
        savingsGoalType: profileData.savings_goal_type,
        savingsGoalValue: profileData.savings_goal_value,
        billingCutoffDay: profileData.billing_cutoff_day,
        currency: profileData.currency,
      });
    }
  }

  // Pull expenses
  const { data: expensesData, error: expensesError } = await supabase
    .from("expenses")
    .select("*")
    .eq("user_id", userId);

  if (expensesError) {
    throw new Error(`Failed to pull expenses: ${expensesError.message}`);
  }

  if (expensesData && expensesData.length > 0) {
    for (const remoteExpense of expensesData) {
      const localExpense = await db.expenses.get(remoteExpense.local_id);
      if (!localExpense) {
        // Only insert if no local expense with this id exists
        await db.expenses.add({
          id: remoteExpense.local_id,
          categoryId: remoteExpense.category_id,
          amount: remoteExpense.amount,
          description: remoteExpense.description,
          date: remoteExpense.date,
          type: remoteExpense.type,
          accountId: remoteExpense.account_id,
          source: remoteExpense.source,
          synced: true,
        });
      }
    }
  }
}
