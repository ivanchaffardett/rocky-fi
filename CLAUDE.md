# Rocky-Fi — Project Context

## What is Rocky-Fi
A personal finance Progressive Web App (PWA) that helps users manage monthly budgets, track daily expenses, and monitor savings goals. Built with an offline-first approach and a hybrid local/cloud data architecture.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, webpack mode) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Local DB | Dexie.js (IndexedDB) |
| Cloud / Auth | Supabase (optional — local-first, sync on sign-in) |
| PWA | @ducanh2912/next-pwa (disabled in dev, service worker in prod) |
| Icons | Lucide React |
| Charts | Recharts |
| Excel import | ExcelJS (replaced xlsx due to known CVEs) |
| Package manager | npm |

## Commands

```bash
npm run dev       # Start dev server (webpack mode, PWA disabled)
npm run build     # Production build (generates public/sw.js)
npm start         # Serve production build
npm run lint      # ESLint
```

> **Note:** `--webpack` flag is required in dev and build scripts because `@ducanh2912/next-pwa` injects webpack config that is incompatible with Next.js 16's default Turbopack mode.

## Folder Structure

```
src/
├── app/
│   ├── (auth)/login/       # Login page
│   ├── (auth)/signup/      # Signup page
│   ├── (app)/              # Protected app shell (layout with BottomNav)
│   │   ├── page.tsx        # Dashboard
│   │   ├── expenses/       # Expense log + fast-add
│   │   ├── budget/         # Categories + spending limits setup
│   │   ├── history/        # Monthly comparisons + charts
│   │   └── settings/       # Profile tab + settings hub
│   │       ├── page.tsx    # Profile screen (avatar, balance cards)
│   │       ├── hub/        # Settings navigation menu
│   │       ├── profile/    # Financial profile form
│   │       ├── accounts/   # Account management (CRUD, balance updates)
│   │       ├── allocation/ # Allocation & Savings (split setup + buckets)
│   │       └── exchange-rates/ # Manual exchange rate management
│   ├── api/auth/callback/  # Supabase OAuth callback
│   ├── api/auth/signout/   # Server-side sign out
│   └── api/sync/           # Cloud sync endpoint
├── components/
│   ├── ui/                 # shadcn/ui (auto-generated, do not edit manually)
│   ├── design-system/      # Reusable primitives shared across features
│   │   └── primitives/     # AmountText, ProgressBar, SegmentedBar, PercentagePill, CategoryBadge, EmptyState
│   ├── dashboard/          # BudgetOverview, SavingsTracker, SpendingChart, SmartAlerts, RecentTransactions, QuickActions
│   ├── expenses/           # ExpenseForm (fast-input), ExpenseList
│   ├── budget/             # CategoryCard, BudgetSetup
│   ├── history/            # MonthSummary, TrendChart, CategoryBreakdownList
│   ├── accounts/           # AccountCard, AccountForm, BalanceUpdateSheet
│   ├── savings/            # SavingsBucketCard, BucketForm
│   └── shared/             # BottomNav, Header, OfflineBanner, ThemeToggle, RockyLogo
├── lib/
│   ├── db/                 # Dexie implementations, organized by entity
│   │   ├── schema.ts       # Dexie db instance + table definitions (v4)
│   │   ├── profile/        # profile.repository.ts
│   │   ├── budget/         # budget.repository.ts
│   │   ├── expense/        # expense.repository.ts
│   │   ├── income/         # income.repository.ts
│   │   ├── account/        # account.repository.ts, account-history.repository.ts
│   │   ├── allocation/     # allocation.repository.ts
│   │   ├── savings-bucket/ # savings-bucket.repository.ts
│   │   ├── exchange-rate/  # exchange-rate.repository.ts
│   │   └── fixed-expenses/ # fixed-expenses.ts (auto-seeds recurring expenses)
│   ├── repositories/       # Abstract repository interfaces (no Dexie dependency)
│   │   ├── profile/        # IProfileRepository
│   │   ├── budget/         # IBudgetRepository
│   │   ├── expense/        # IExpenseRepository
│   │   ├── income/         # IIncomeRepository
│   │   ├── account/        # IAccountRepository, IAccountHistoryRepository
│   │   ├── allocation/     # IAllocationRepository
│   │   ├── savings-bucket/ # ISavingsBucketRepository
│   │   └── exchange-rate/  # IExchangeRateRepository
│   ├── hooks/              # React hooks, organized by domain
│   │   ├── profile/        # useProfile.ts
│   │   ├── budget/         # useBudget.ts
│   │   ├── expense/        # useExpenses.ts
│   │   ├── income/         # useIncome.ts
│   │   ├── history/        # useHistory.ts
│   │   ├── dashboard/      # useAlerts.ts, useSavings.ts
│   │   ├── account/        # useAccounts.ts
│   │   ├── allocation/     # useAllocation.ts
│   │   ├── savings-bucket/ # useSavingsBuckets.ts
│   │   ├── exchange-rate/  # useExchangeRates.ts
│   │   └── sync/           # useSync.ts
│   ├── context/            # React contexts (SyncProvider wraps app layout)
│   ├── supabase/           # client.ts (browser), server.ts (SSR), sync.ts (push/pull logic)
│   ├── types/              # Domain types, organized by entity
│   │   ├── profile/        # profile.types.ts
│   │   ├── budget/         # budget.types.ts
│   │   ├── expense/        # expense.types.ts
│   │   ├── income/         # income.types.ts
│   │   ├── account/        # account.types.ts (Account, AccountHistory)
│   │   ├── allocation/     # allocation.types.ts
│   │   ├── savings-bucket/ # savings-bucket.types.ts
│   │   ├── exchange-rate/  # exchange-rate.types.ts
│   │   └── index.ts        # Barrel — always import from "@/lib/types"
│   └── utils/              # currency.ts, dates.ts, calculations.ts, excel-import.ts
```

## Data Architecture

- **Offline-first:** all reads/writes go to Dexie (IndexedDB) first. Supabase sync runs in the background when online.
- **Auth is optional:** the app works fully without login. Signing into Supabase enables cross-device sync.
- **Two-way sync:** push-then-pull strategy. Local changes (marked `synced: false`) push to Supabase, then cloud data is pulled and merged using `updated_at` timestamp comparison (cloud wins if newer). Pull queries run in parallel via `Promise.all` for speed.
- **Soft deletes:** deletable entities use a `deletedAt` field instead of hard deletes. Soft-deleted records are synced to cloud so deletions propagate across devices. Repositories filter out soft-deleted records on reads.
- **Sync lifecycle:** initial sync on sign-in (`initializeAuth`), periodic sync every 5 minutes, sync on tab visibility change. 60-second timeout prevents indefinite hangs.
- **Singleton entities:** Profile and Allocation are singletons — always pushed (no `synced` flag), never soft-deleted. Upsert uses `onConflict: "user_id"`.
- **Multi-record entities:** Expenses, Categories, Accounts, AccountHistory, SavingsBuckets, ExchangeRates, Incomes use `onConflict: "user_id,local_id"` for upsert.
- **Fixed expense auto-registration:** `lib/db/fixed-expenses/fixed-expenses.ts` seeds recurring expenses on app load when a new billing cycle starts.
- **Smart alerts:** computed client-side in `hooks/dashboard/useAlerts.ts` from current budget state — no backend required.
- **Excel import:** handled entirely client-side via ExcelJS — no file upload to a server.
- **Repository pattern:** `lib/repositories/` holds abstract interfaces; `lib/db/` holds Dexie implementations. Hooks consume repositories, not Dexie directly.
- **Additional income:** `Income` records track one-off earnings per billing cycle. UI lives inside the Net Monthly Income card in Settings. `useIncome(billingCutoffDay)` scopes queries to the current cycle automatically.
- **DB versioning:** schema is at version 4 — always add new tables in a new `db.version(n).stores({...})` block, never mutate an existing version.
- **Accounts & allocation:** `Account` records store bank/cash balances (cycle-independent, manually updated). `Allocation` splits total balance across accounts into "To Save" and "To Spend" (fixed amount or percentage). `SavingsBucket` subdivides the "To Save" pool into named buckets. `ExchangeRate` stores manual currency conversion rates.
- **Expense sourcing:** each expense optionally links to an `Account` (auto-decrements balance) and has a `source` ("to-spend" or "to-save", defaults to "to-spend").

## Import Conventions

- Types: always import from `@/lib/types` (barrel), never from the subdirectory directly.
- Design system primitives: import from `@/components/design-system`.
- Hooks: import from their domain path, e.g. `@/lib/hooks/profile/useProfile`.
- Repositories: hooks use the Dexie implementations in `@/lib/db/<entity>/<entity>.repository`.

## Core Domain Types

All mutable entities include `updatedAt` (ISO string, auto-set by repositories). Deletable entities also have `deletedAt` (soft-delete) and `synced` (boolean, marks whether pushed to cloud).

- `FinancialProfile` — name (optional), net monthly income, savings goal (fixed amount or % of income), billing cutoff day, currency, updatedAt
- `Category` — name, type (`fixed` | `dynamic`), monthly spending limit, color, icon, updatedAt, deletedAt, synced
- `Expense` — categoryId, amount, description, date (ISO), type (`fixed` | `dynamic`), accountId (optional), source (`"to-spend"` | `"to-save"`), updatedAt, deletedAt, synced
- `Income` — amount, description, date (ISO), createdAt, updatedAt, deletedAt, synced — represents one-off additional earnings within a billing cycle (e.g. freelance, bonus)
- `Account` — name, type (`bank` | `cash` | `other`), balance, currency (string), updatedAt, deletedAt, synced
- `AccountHistory` — accountId, balance, date, updatedAt, deletedAt, synced — snapshot on each balance update
- `Allocation` — toSaveAmount, toSpendAmount, mode (`percentage` | `fixed`), percentage (optional), updatedAt
- `SavingsBucket` — name, amount, updatedAt, deletedAt, synced — named subdivision of the "To Save" pool
- `ExchangeRate` — fromCurrency, toCurrency, rate, updatedAt, deletedAt, synced — manually entered by user

## Team

| Person | Role |
|---|---|
| Ivan | Budget categories + fixed expenses, History & analytics |
| Ariam | Expense logging, Dashboard, Auth UI |

Both are working UI-first. Backend work (Supabase sync, Excel import, month-end summary) is tackled together after the UI is solid.

## Branching Convention

- `main` — stable, always deployable
- `ivan/<feature>` — Ivan's feature branches (e.g. `ivan/budget-categories`)
- `ariam/<feature>` — Ariam's feature branches (e.g. `ariam/expense-logging`)
- Open a PR to merge into `main` when a feature is complete

## Feature Implementation Order

| # | Feature | Owner | Status | Branch |
|---|---|---|---|---|
| 1 | Project initialization | — | ✅ Done | — |
| 2 | Financial profile setup | Ivan | ✅ Done | — |
| 3 | Budget categories + fixed expenses | Ivan | ✅ Done | — |
| 4 | Expense logging (fast-input UI) | Ariam | ✅ Done | `ariam/expenses-loggin` |
| 5 | Dashboard (real-time overview + smart alerts) | Ariam | ✅ Done | `ariam/expenses-loggin` |
| 6 | History & analytics (charts, month-over-month) | Ivan | ✅ Done | `ivan/history` |
| 7 | UI styling pass (screen by screen) | Together | ✅ Done | `ivan/dashboard` |
| 8 | Account management & savings allocation | Together | ✅ Done | `ivan/dashboard` |
| 9 | Auth + Supabase cloud sync | Together | ✅ Done | `ariam/setting-ui` |
| 10 | Excel import | Together | 🔲 Backend phase | — |
| 11 | Month-end summary (auto-generated) | Together | 🔲 Backend phase | — |

## Environment Variables

Copy `.env.example` to `.env.local` and fill in Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Theming & Dark Mode

- **Library:** `next-themes` — wraps the root layout, sets `.dark` class on `<html>`, persists preference to localStorage, respects OS `prefers-color-scheme`.
- **Strategy:** Tailwind `dark:` variant is activated by the `.dark` class (configured via `@custom-variant dark` in globals.css).
- **Color tokens:** All colors are CSS custom properties defined in `globals.css` under `:root` (light) and `.dark`. Never use raw Tailwind color classes (e.g. `bg-gray-50`) — always use semantic tokens.
- **Semantic token mapping:**

| Token | Use for |
|---|---|
| `bg-background` / `text-foreground` | Page background and primary text |
| `bg-card` / `text-card-foreground` | Surface cards and panels |
| `bg-muted` / `text-muted-foreground` | Subtle backgrounds and secondary text |
| `border-border` | All borders and dividers |
| `bg-primary` / `text-primary-foreground` | CTAs, active states, links |
| `text-positive` / `bg-positive-subtle` | Income, savings, under-budget amounts |
| `text-negative` / `bg-negative-subtle` | Overspend, debt, errors |
| `text-warning` / `bg-warning-subtle` | Approaching budget limit |
| `bg-destructive` | Destructive actions |

- **Theme toggle:** `ThemeToggle` component in `components/shared/` — uses `useTheme()` from `next-themes`, renders Sun/Moon Lucide icons.
- **Additional tokens:** `--primary-subtle` (pastel lilac), `--accent-pop` (lime-green for insight banners) — both have light and dark variants.

## UI & Design System

- **Font:** Work Sans (Google Fonts) — configured via `next/font/google` with CSS variable `--font-work-sans`, mapped to Tailwind's `--font-sans` in the `@theme` block.
- **Icons:** Lucide React for all UI icons. Emojis are only used in user-facing content (e.g. category icon picker in BudgetSetup).
- **Design system primitives** (in `components/design-system/primitives/`):
  - `AmountText` — currency display with variants (default, positive, negative, warning) and sizes (sm, md, lg, xl). The `xl` size splits whole dollars and cents with different styling.
  - `SegmentedBar` — discrete vertical bars progress indicator with gradient opacity (light→dark). Auto-detects color variant from value. Configurable segments and height.
  - `PercentagePill` — small rounded pill showing a percentage, color-coded by threshold.
  - `CategoryBadge` — category icon in a rounded square container with pastel background color.
  - `ProgressBar` — smooth fill bar (legacy, still used in some screens).
  - `EmptyState` — centered placeholder with icon (ReactNode), title, description, optional CTA.
- **Dashboard layout** (Home screen):
  1. Header — greeting + cycle dates + ThemeToggle + RockyLogo
  2. Hero "Your spent" section (no card wrapper) — `AmountText xl` + green percentage
  3. Income/Expenses — two side-by-side pastel cards with Lucide icons
  4. QuickActions — Payment, Withdraw, Investment buttons (no-op for now)
  5. SmartAlerts — insight banners (lime-green for warnings, red for danger)
  6. RecentTransactions — last 5 expenses with time-ago, each row on grey background
  7. SavingsTracker — goal progress with SegmentedBar
  8. Categories (BudgetOverview) — per-category cards with SegmentedBar + PercentagePill

## Profile Tab & Account Management

The bottom nav "Settings" tab has been redesigned as a **"Profile" tab** (CircleUser icon):

- **Profile screen** (`/settings`): Centered avatar circle with user initials, greeting with name, three hero cards (Total Balance across all accounts, To Spend remaining, Saved amount). Settings gear icon in top-right navigates to the settings hub.
- **Settings hub** (`/settings/hub`): Full-page navigation menu with items:
  - Financial Profile → `/settings/profile`
  - Account Management → `/settings/accounts`
  - Allocation & Savings → `/settings/allocation`
  - Exchange Rates → `/settings/exchange-rates`

### Account Management Concepts

- **Accounts** are cycle-independent — balances accumulate and are manually updated anytime.
- **Allocation** splits total balance (across all accounts, converted to primary currency) into "To Save" and "To Spend". Mode can be percentage or fixed amount. Auto-rebalances when expenses reduce "To Spend".
- **Savings buckets** are named subdivisions of the "To Save" pool. No targets — just named amounts. Users can edit amounts to move money between buckets.
- **Exchange rates** are manually entered per currency pair. Used to convert multi-currency account balances to the user's primary currency for totals.
- **Expense sourcing**: when logging an expense, user optionally picks which account paid (auto-decrements balance + logs history) and whether the expense comes from "To Spend" (default) or "To Save".
- **Coexistence**: `FinancialProfile.savingsGoalValue` is the monthly savings goal; "To Save" is the accumulated savings pool across months. Both coexist.
- **Dashboard hero toggle**: switches between "Total Balance" (all accounts) and "To Spend" remaining.

## Stretch Goals

Nice-to-haves for after the core product is complete. Not in scope yet — collect here for future implementation.

- **Avatar customization in Settings** — the Settings page currently shows a default User icon in a gradient square. Nice-to-have: let the user pick or upload a profile avatar. Store the image as a base64 data URL in the `FinancialProfile` record (new optional `avatarUrl` field). UI: tap the avatar in `/settings` to open a file picker (`<input type="file" accept="image/*">`), crop/resize client-side to 128×128, and save. Falls back to the current gradient + User icon when no avatar is set.
- **Quick Actions functionality** — wire up the three dashboard quick action buttons: (1) Quick Expense — fast-add expense bottom sheet inline on the dashboard without navigating away; (2) Add Income — log a one-off income entry for the cycle (Income table + useIncome hook already exist, just needs a quick-entry UI); (3) Import — trigger the Excel import flow from the dashboard.
- **Dismissable alerts** — allow users to swipe away smart alerts (swipe gesture on touch screens). Consider persisting dismissed alert IDs in IndexedDB so they don't reappear until conditions change.
- **Savings distribution** — let users allocate their monthly savings across named buckets (e.g. "Future apartment $100, Emergency fund $200"). Each bucket would have a name, target amount, and running total. UI could live inside or alongside the Savings goal card.
- **Notifications / Reminders** — push or in-app reminders (e.g. log your expenses, approaching budget limit, billing cycle ending soon). Would leverage the PWA service worker for push notifications.
- **AI spending insights** — integrate an AI model (e.g. Claude API) to analyze the user's spending and saving patterns and surface personalized insights. Could manifest as a dedicated "Insights" section, a chat-style interface, or enriched smart alerts. Potential prompts: "You spend 40% more on dining out in weekends", "At this pace you won't hit your savings goal", "Your grocery budget has been under limit 3 cycles in a row."

## Supabase Migrations

All migrations have been applied. Files live in `supabase/migrations/`:

| File | Purpose | Status |
|---|---|---|
| `002_all_tables.sql` | Creates accounts, account_history, categories, allocations, savings_buckets, exchange_rates, incomes tables with RLS | ✅ Applied |
| `003_sync_improvements.sql` | Adds `updated_at` and `deleted_at` columns to all tables for two-way sync | ✅ Applied |
| `004_fix_expenses_constraint.sql` | Adds `unique(user_id, local_id)` constraint to expenses table + `local_id` column | ✅ Applied |

**Pre-existing tables:** `profiles`, `expenses` (created via Supabase Dashboard before migration system).

**RLS:** All tables have row-level security enabled with `auth.uid() = user_id` policies.

---

## Key Decisions & Constraints

- Use `--webpack` flag always — never remove it from dev/build scripts.
- Do not edit files inside `src/components/ui/` manually — use `npx shadcn add <component>` instead.
- `public/sw.js` and `public/workbox-*.js` are auto-generated at build time — do not commit them.
- Billing cycle is user-defined (not calendar month) — always use `billingCutoffDay` from `FinancialProfile` when calculating "current month" ranges.
- Keep all financial math in `lib/utils/calculations.ts` for consistency and testability.
