-- ============================================================
-- Rocky-Fi: Add updated_at and deleted_at for two-way sync
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Add updated_at where missing ──────────────────────────────

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE account_history ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE allocations ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE savings_buckets ADD COLUMN IF NOT EXISTS updated_at text;
ALTER TABLE incomes ADD COLUMN IF NOT EXISTS updated_at text;
-- accounts and exchange_rates already have updated_at

-- ── Add deleted_at for soft deletes ───────────────────────────

ALTER TABLE expenses ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE account_history ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE savings_buckets ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE exchange_rates ADD COLUMN IF NOT EXISTS deleted_at text;
ALTER TABLE incomes ADD COLUMN IF NOT EXISTS deleted_at text;
-- profiles and allocations are singletons, no soft-delete needed
