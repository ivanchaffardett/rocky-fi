-- ============================================================
-- Rocky-Fi: All sync tables
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Accounts ────────────────────────────────────────────────
create table if not exists accounts (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete cascade not null,
  local_id    int not null,
  name        text not null,
  type        text not null,
  balance     numeric not null default 0,
  currency    text not null default 'USD',
  updated_at  text,
  unique(user_id, local_id)
);

alter table accounts enable row level security;
create policy "own accounts" on accounts for all using (auth.uid() = user_id);

-- ── Account History ─────────────────────────────────────────
create table if not exists account_history (
  id               bigserial primary key,
  user_id          uuid references auth.users(id) on delete cascade not null,
  local_id         int not null,
  account_local_id int not null,
  balance          numeric not null,
  date             text not null,
  unique(user_id, local_id)
);

alter table account_history enable row level security;
create policy "own account_history" on account_history for all using (auth.uid() = user_id);

-- ── Categories (Budget) ─────────────────────────────────────
create table if not exists categories (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete cascade not null,
  local_id    int not null,
  name        text not null,
  type        text not null,
  "limit"     numeric not null default 0,
  color       text,
  icon        text,
  unique(user_id, local_id)
);

alter table categories enable row level security;
create policy "own categories" on categories for all using (auth.uid() = user_id);

-- ── Allocations ─────────────────────────────────────────────
create table if not exists allocations (
  id              bigserial primary key,
  user_id         uuid references auth.users(id) on delete cascade unique not null,
  to_save_amount  numeric not null default 0,
  to_spend_amount numeric not null default 0,
  mode            text not null default 'percentage',
  percentage      numeric
);

alter table allocations enable row level security;
create policy "own allocations" on allocations for all using (auth.uid() = user_id);

-- ── Savings Buckets ─────────────────────────────────────────
create table if not exists savings_buckets (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete cascade not null,
  local_id    int not null,
  name        text not null,
  amount      numeric not null default 0,
  unique(user_id, local_id)
);

alter table savings_buckets enable row level security;
create policy "own savings_buckets" on savings_buckets for all using (auth.uid() = user_id);

-- ── Exchange Rates ──────────────────────────────────────────
create table if not exists exchange_rates (
  id             bigserial primary key,
  user_id        uuid references auth.users(id) on delete cascade not null,
  local_id       int not null,
  from_currency  text not null,
  to_currency    text not null,
  rate           numeric not null,
  updated_at     text,
  unique(user_id, local_id)
);

alter table exchange_rates enable row level security;
create policy "own exchange_rates" on exchange_rates for all using (auth.uid() = user_id);

-- ── Incomes ─────────────────────────────────────────────────
create table if not exists incomes (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete cascade not null,
  local_id    int not null,
  amount      numeric not null,
  description text,
  date        text not null,
  created_at  text,
  unique(user_id, local_id)
);

alter table incomes enable row level security;
create policy "own incomes" on incomes for all using (auth.uid() = user_id);
