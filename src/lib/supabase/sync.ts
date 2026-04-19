import { SupabaseClient } from "@supabase/supabase-js";
import { db } from "@/lib/db/schema";
import { profileRepository } from "@/lib/db/profile/profile.repository";
import type { FinancialProfile } from "@/lib/types";

// ─── Profile ───────────────────────────────────────────────────────────────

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
    updated_at: profile.updatedAt ?? new Date().toISOString(),
  });
  if (error) throw new Error(`Failed to sync profile: ${error.message}`);
}

// ─── Expenses ──────────────────────────────────────────────────────────────

export async function pushExpenses(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allExpenses = await db.expenses.toArray();
  const unsynced = allExpenses.filter((e) => e.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((e) => ({
    user_id: userId,
    local_id: e.id,
    category_id: e.categoryId,
    amount: e.amount,
    description: e.description,
    date: e.date,
    type: e.type,
    account_id: e.accountId,
    source: e.source,
    updated_at: e.updatedAt ?? new Date().toISOString(),
    deleted_at: e.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("expenses")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync expenses: ${error.message}`);

  await db.expenses.bulkUpdate(
    unsynced.map((e) => ({ key: e.id!, changes: { synced: true } }))
  );
}

// ─── Accounts ──────────────────────────────────────────────────────────────

export async function pushAccounts(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allAccounts = await db.accounts.toArray();
  const unsynced = allAccounts.filter((a) => a.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((a) => ({
    user_id: userId,
    local_id: a.id,
    name: a.name,
    type: a.type,
    balance: a.balance,
    currency: a.currency,
    updated_at: a.updatedAt ?? new Date().toISOString(),
    deleted_at: a.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("accounts")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync accounts: ${error.message}`);

  await db.accounts.bulkUpdate(
    unsynced.map((a) => ({ key: a.id!, changes: { synced: true } }))
  );
}

// ─── Account History ───────────────────────────────────────────────────────

export async function pushAccountHistory(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allHistory = await db.accountHistory.toArray();
  const unsynced = allHistory.filter((h) => h.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((h) => ({
    user_id: userId,
    local_id: h.id,
    account_local_id: h.accountId,
    balance: h.balance,
    date: h.date,
    updated_at: h.updatedAt ?? new Date().toISOString(),
    deleted_at: h.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("account_history")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync account history: ${error.message}`);

  await db.accountHistory.bulkUpdate(
    unsynced.map((h) => ({ key: h.id!, changes: { synced: true } }))
  );
}

// ─── Categories (Budget) ──────────────────────────────────────────────────

export async function pushCategories(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allCategories = await db.categories.toArray();
  const unsynced = allCategories.filter((c) => c.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((c) => ({
    user_id: userId,
    local_id: c.id,
    name: c.name,
    type: c.type,
    "limit": c.limit,
    color: c.color,
    icon: c.icon,
    updated_at: c.updatedAt ?? new Date().toISOString(),
    deleted_at: c.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("categories")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync categories: ${error.message}`);

  await db.categories.bulkUpdate(
    unsynced.map((c) => ({ key: c.id!, changes: { synced: true } }))
  );
}

// ─── Allocation ────────────────────────────────────────────────────────────

export async function pushAllocation(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allocation = await db.allocation.toCollection().first();
  if (!allocation) return;

  const { error } = await supabase.from("allocations").upsert({
    user_id: userId,
    to_save_amount: allocation.toSaveAmount,
    to_spend_amount: allocation.toSpendAmount,
    mode: allocation.mode,
    percentage: allocation.percentage,
    updated_at: allocation.updatedAt ?? new Date().toISOString(),
  });
  if (error) throw new Error(`Failed to sync allocation: ${error.message}`);
}

// ─── Savings Buckets ───────────────────────────────────────────────────────

export async function pushSavingsBuckets(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allBuckets = await db.savingsBuckets.toArray();
  const unsynced = allBuckets.filter((b) => b.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((b) => ({
    user_id: userId,
    local_id: b.id,
    name: b.name,
    amount: b.amount,
    updated_at: b.updatedAt ?? new Date().toISOString(),
    deleted_at: b.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("savings_buckets")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync savings buckets: ${error.message}`);

  await db.savingsBuckets.bulkUpdate(
    unsynced.map((b) => ({ key: b.id!, changes: { synced: true } }))
  );
}

// ─── Exchange Rates ────────────────────────────────────────────────────────

export async function pushExchangeRates(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allRates = await db.exchangeRates.toArray();
  const unsynced = allRates.filter((r) => r.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((r) => ({
    user_id: userId,
    local_id: r.id,
    from_currency: r.fromCurrency,
    to_currency: r.toCurrency,
    rate: r.rate,
    updated_at: r.updatedAt ?? new Date().toISOString(),
    deleted_at: r.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("exchange_rates")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync exchange rates: ${error.message}`);

  await db.exchangeRates.bulkUpdate(
    unsynced.map((r) => ({ key: r.id!, changes: { synced: true } }))
  );
}

// ─── Incomes ───────────────────────────────────────────────────────────────

export async function pushIncomes(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allIncomes = await db.incomes.toArray();
  const unsynced = allIncomes.filter((i) => i.synced !== true);
  if (unsynced.length === 0) return;

  const rows = unsynced.map((i) => ({
    user_id: userId,
    local_id: i.id,
    amount: i.amount,
    description: i.description,
    date: i.date,
    created_at: i.createdAt,
    updated_at: i.updatedAt ?? new Date().toISOString(),
    deleted_at: i.deletedAt ?? null,
  }));

  const { error } = await supabase
    .from("incomes")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync incomes: ${error.message}`);

  await db.incomes.bulkUpdate(
    unsynced.map((i) => ({ key: i.id!, changes: { synced: true } }))
  );
}

// ─── Push All ──────────────────────────────────────────────────────────────

export async function pushAll(
  supabase: SupabaseClient,
  userId: string,
  profile: FinancialProfile | null
): Promise<void> {
  if (profile) await pushProfile(supabase, userId, profile);
  await pushExpenses(supabase, userId);
  await pushAccounts(supabase, userId);
  await pushAccountHistory(supabase, userId);
  await pushCategories(supabase, userId);
  await pushAllocation(supabase, userId);
  await pushSavingsBuckets(supabase, userId);
  await pushExchangeRates(supabase, userId);
  await pushIncomes(supabase, userId);
}

// ─── Pull From Cloud (two-way merge) ─────────────────────────────────────

/**
 * Pulls data from Supabase and merges into local IndexedDB.
 * - New cloud records are inserted locally.
 * - Cloud records newer than local (by updated_at) overwrite local.
 * - Cloud soft-deletes are applied locally.
 * - Already-up-to-date records are left untouched.
 */
export async function pullFromCloud(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  // ── Profile ──
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (profileError && profileError.code !== "PGRST116") {
    throw new Error(`Failed to pull profile: ${profileError.message}`);
  }
  if (profileData) {
    const local = await profileRepository.get();
    const cloudUpdated = profileData.updated_at || "";
    const localUpdated = local?.updatedAt || "";

    if (!local) {
      await db.profile.add({
        name: profileData.name,
        netMonthlyIncome: profileData.net_monthly_income,
        savingsGoalType: profileData.savings_goal_type,
        savingsGoalValue: profileData.savings_goal_value,
        billingCutoffDay: profileData.billing_cutoff_day,
        currency: profileData.currency,
        updatedAt: profileData.updated_at,
      });
    } else if (cloudUpdated > localUpdated) {
      await db.profile.update(local.id!, {
        name: profileData.name,
        netMonthlyIncome: profileData.net_monthly_income,
        savingsGoalType: profileData.savings_goal_type,
        savingsGoalValue: profileData.savings_goal_value,
        billingCutoffDay: profileData.billing_cutoff_day,
        currency: profileData.currency,
        updatedAt: profileData.updated_at,
      });
    }
  }

  // ── Categories ──
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", userId);

  if (categoriesData && categoriesData.length > 0) {
    for (const remote of categoriesData) {
      const local = await db.categories.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.categories.add({
            id: remote.local_id,
            name: remote.name,
            type: remote.type,
            limit: remote.limit,
            color: remote.color,
            icon: remote.icon,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.categories.update(local.id!, {
          name: remote.name,
          type: remote.type,
          limit: remote.limit,
          color: remote.color,
          icon: remote.icon,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Accounts ──
  const { data: accountsData } = await supabase
    .from("accounts")
    .select("*")
    .eq("user_id", userId);

  if (accountsData && accountsData.length > 0) {
    for (const remote of accountsData) {
      const local = await db.accounts.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.accounts.add({
            id: remote.local_id,
            name: remote.name,
            type: remote.type,
            balance: remote.balance,
            currency: remote.currency,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.accounts.update(local.id!, {
          name: remote.name,
          type: remote.type,
          balance: remote.balance,
          currency: remote.currency,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Account History ──
  const { data: historyData } = await supabase
    .from("account_history")
    .select("*")
    .eq("user_id", userId);

  if (historyData && historyData.length > 0) {
    for (const remote of historyData) {
      const local = await db.accountHistory.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.accountHistory.add({
            id: remote.local_id,
            accountId: remote.account_local_id,
            balance: remote.balance,
            date: remote.date,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.accountHistory.update(local.id!, {
          accountId: remote.account_local_id,
          balance: remote.balance,
          date: remote.date,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Expenses ──
  const { data: expensesData } = await supabase
    .from("expenses")
    .select("*")
    .eq("user_id", userId);

  if (expensesData && expensesData.length > 0) {
    for (const remote of expensesData) {
      const local = await db.expenses.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.expenses.add({
            id: remote.local_id,
            categoryId: remote.category_id,
            amount: remote.amount,
            description: remote.description,
            date: remote.date,
            type: remote.type,
            accountId: remote.account_id,
            source: remote.source,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.expenses.update(local.id!, {
          categoryId: remote.category_id,
          amount: remote.amount,
          description: remote.description,
          date: remote.date,
          type: remote.type,
          accountId: remote.account_id,
          source: remote.source,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Allocation ──
  const { data: allocData, error: allocError } = await supabase
    .from("allocations")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (allocError && allocError.code !== "PGRST116") {
    // Ignore "no rows" error
  }
  if (allocData) {
    const local = await db.allocation.toCollection().first();
    const cloudUpdated = allocData.updated_at || "";
    const localUpdated = local?.updatedAt || "";

    if (!local) {
      await db.allocation.add({
        toSaveAmount: allocData.to_save_amount,
        toSpendAmount: allocData.to_spend_amount,
        mode: allocData.mode,
        percentage: allocData.percentage,
        updatedAt: allocData.updated_at,
      });
    } else if (cloudUpdated > localUpdated) {
      await db.allocation.update(local.id!, {
        toSaveAmount: allocData.to_save_amount,
        toSpendAmount: allocData.to_spend_amount,
        mode: allocData.mode,
        percentage: allocData.percentage,
        updatedAt: allocData.updated_at,
      });
    }
  }

  // ── Savings Buckets ──
  const { data: bucketsData } = await supabase
    .from("savings_buckets")
    .select("*")
    .eq("user_id", userId);

  if (bucketsData && bucketsData.length > 0) {
    for (const remote of bucketsData) {
      const local = await db.savingsBuckets.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.savingsBuckets.add({
            id: remote.local_id,
            name: remote.name,
            amount: remote.amount,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.savingsBuckets.update(local.id!, {
          name: remote.name,
          amount: remote.amount,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Exchange Rates ──
  const { data: ratesData } = await supabase
    .from("exchange_rates")
    .select("*")
    .eq("user_id", userId);

  if (ratesData && ratesData.length > 0) {
    for (const remote of ratesData) {
      const local = await db.exchangeRates.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.exchangeRates.add({
            id: remote.local_id,
            fromCurrency: remote.from_currency,
            toCurrency: remote.to_currency,
            rate: remote.rate,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.exchangeRates.update(local.id!, {
          fromCurrency: remote.from_currency,
          toCurrency: remote.to_currency,
          rate: remote.rate,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }

  // ── Incomes ──
  const { data: incomesData } = await supabase
    .from("incomes")
    .select("*")
    .eq("user_id", userId);

  if (incomesData && incomesData.length > 0) {
    for (const remote of incomesData) {
      const local = await db.incomes.get(remote.local_id);
      const cloudUpdated = remote.updated_at || "";
      const localUpdated = local?.updatedAt || "";

      if (!local) {
        if (!remote.deleted_at) {
          await db.incomes.add({
            id: remote.local_id,
            amount: remote.amount,
            description: remote.description,
            date: remote.date,
            createdAt: remote.created_at,
            updatedAt: remote.updated_at,
            synced: true,
          });
        }
      } else if (cloudUpdated > localUpdated) {
        await db.incomes.update(local.id!, {
          amount: remote.amount,
          description: remote.description,
          date: remote.date,
          createdAt: remote.created_at,
          updatedAt: remote.updated_at,
          deletedAt: remote.deleted_at || undefined,
          synced: true,
        });
      }
    }
  }
}
