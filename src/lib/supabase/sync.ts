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
  const { error } = await supabase.from("profiles").upsert(
    {
      user_id: userId,
      name: profile.name,
      net_monthly_income: profile.netMonthlyIncome,
      savings_goal_type: profile.savingsGoalType,
      savings_goal_value: profile.savingsGoalValue,
      billing_cutoff_day: profile.billingCutoffDay,
      currency: profile.currency,
    },
    { onConflict: "user_id" }
  );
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
  const accounts = await db.accounts.toArray();
  if (accounts.length === 0) return;

  const rows = accounts.map((a) => ({
    user_id: userId,
    local_id: a.id,
    name: a.name,
    type: a.type,
    balance: a.balance,
    currency: a.currency,
    updated_at: a.updatedAt,
  }));

  const { error } = await supabase
    .from("accounts")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync accounts: ${error.message}`);
}

// ─── Account History ───────────────────────────────────────────────────────

export async function pushAccountHistory(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const history = await db.accountHistory.toArray();
  if (history.length === 0) return;

  const rows = history.map((h) => ({
    user_id: userId,
    local_id: h.id,
    account_local_id: h.accountId,
    balance: h.balance,
    date: h.date,
  }));

  const { error } = await supabase
    .from("account_history")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync account history: ${error.message}`);
}

// ─── Categories (Budget) ──────────────────────────────────────────────────

export async function pushCategories(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const categories = await db.categories.toArray();
  if (categories.length === 0) return;

  const rows = categories.map((c) => ({
    user_id: userId,
    local_id: c.id,
    name: c.name,
    type: c.type,
    "limit": c.limit,
    color: c.color,
    icon: c.icon,
  }));

  const { error } = await supabase
    .from("categories")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync categories: ${error.message}`);
}

// ─── Allocation ────────────────────────────────────────────────────────────

export async function pushAllocation(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const allocation = await db.allocation.toCollection().first();
  if (!allocation) return;

  const { error } = await supabase.from("allocations").upsert(
    {
      user_id: userId,
      to_save_amount: allocation.toSaveAmount,
      to_spend_amount: allocation.toSpendAmount,
      mode: allocation.mode,
      percentage: allocation.percentage,
    },
    { onConflict: "user_id" }
  );
  if (error) throw new Error(`Failed to sync allocation: ${error.message}`);
}

// ─── Savings Buckets ───────────────────────────────────────────────────────

export async function pushSavingsBuckets(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const buckets = await db.savingsBuckets.toArray();
  if (buckets.length === 0) return;

  const rows = buckets.map((b) => ({
    user_id: userId,
    local_id: b.id,
    name: b.name,
    amount: b.amount,
  }));

  const { error } = await supabase
    .from("savings_buckets")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync savings buckets: ${error.message}`);
}

// ─── Exchange Rates ────────────────────────────────────────────────────────

export async function pushExchangeRates(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const rates = await db.exchangeRates.toArray();
  if (rates.length === 0) return;

  const rows = rates.map((r) => ({
    user_id: userId,
    local_id: r.id,
    from_currency: r.fromCurrency,
    to_currency: r.toCurrency,
    rate: r.rate,
    updated_at: r.updatedAt,
  }));

  const { error } = await supabase
    .from("exchange_rates")
    .upsert(rows, { onConflict: "user_id,local_id" });
  if (error) throw new Error(`Failed to sync exchange rates: ${error.message}`);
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

// ─── Pull From Cloud (new device) ─────────────────────────────────────────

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
    if (!local) {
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

  // ── Categories ──
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", userId);

  if (categoriesData && categoriesData.length > 0) {
    for (const remote of categoriesData) {
      const local = await db.categories.get(remote.local_id);
      if (!local) {
        await db.categories.add({
          id: remote.local_id,
          name: remote.name,
          type: remote.type,
          limit: remote.limit,
          color: remote.color,
          icon: remote.icon,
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
      if (!local) {
        await db.accounts.add({
          id: remote.local_id,
          name: remote.name,
          type: remote.type,
          balance: remote.balance,
          currency: remote.currency,
          updatedAt: remote.updated_at,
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
      if (!local) {
        await db.accountHistory.add({
          id: remote.local_id,
          accountId: remote.account_local_id,
          balance: remote.balance,
          date: remote.date,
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
      if (!local) {
        await db.expenses.add({
          id: remote.local_id,
          categoryId: remote.category_id,
          amount: remote.amount,
          description: remote.description,
          date: remote.date,
          type: remote.type,
          accountId: remote.account_id,
          source: remote.source,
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
    if (!local) {
      await db.allocation.add({
        toSaveAmount: allocData.to_save_amount,
        toSpendAmount: allocData.to_spend_amount,
        mode: allocData.mode,
        percentage: allocData.percentage,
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
      if (!local) {
        await db.savingsBuckets.add({
          id: remote.local_id,
          name: remote.name,
          amount: remote.amount,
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
      if (!local) {
        await db.exchangeRates.add({
          id: remote.local_id,
          fromCurrency: remote.from_currency,
          toCurrency: remote.to_currency,
          rate: remote.rate,
          updatedAt: remote.updated_at,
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
      if (!local) {
        await db.incomes.add({
          id: remote.local_id,
          amount: remote.amount,
          description: remote.description,
          date: remote.date,
          createdAt: remote.created_at,
          synced: true,
        });
      }
    }
  }
}
