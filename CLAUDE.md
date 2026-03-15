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
│   ├── (auth)/login        # Login page
│   ├── (auth)/signup       # Signup page
│   ├── (app)/              # Protected app shell (layout with BottomNav)
│   │   ├── page.tsx        # Dashboard
│   │   ├── expenses/       # Expense log + fast-add
│   │   ├── budget/         # Categories + spending limits setup
│   │   ├── history/        # Monthly comparisons + charts
│   │   └── settings/       # Financial profile + Excel import
│   ├── api/auth/callback/  # Supabase OAuth callback
│   └── api/sync/           # Cloud sync endpoint
├── components/
│   ├── ui/                 # shadcn/ui (auto-generated, do not edit manually)
│   ├── dashboard/          # BudgetOverview, SavingsTracker, SpendingChart, SmartAlerts
│   ├── expenses/           # ExpenseForm (fast-input), ExpenseList
│   ├── budget/             # CategoryCard, BudgetSetup
│   ├── history/            # MonthSummary, TrendChart
│   └── shared/             # BottomNav, Header, OfflineBanner
├── lib/
│   ├── db/                 # Dexie schema + CRUD (schema.ts, expenses.ts, budget.ts, profile.ts, fixed-expenses.ts)
│   ├── supabase/           # client.ts (browser), server.ts (SSR), sync.ts
│   ├── hooks/              # useExpenses, useBudget, useSavings, useAlerts, useSync
│   ├── utils/              # currency.ts, dates.ts, calculations.ts, excel-import.ts
│   └── types/              # expense.ts, budget.ts, profile.ts, index.ts
```

## Data Architecture

- **Offline-first:** all reads/writes go to Dexie (IndexedDB) first. Supabase sync runs in the background when online.
- **Auth is optional:** the app works fully without login. Signing into Supabase enables cross-device sync.
- **Fixed expense auto-registration:** `lib/db/fixed-expenses.ts` seeds recurring expenses on app load when a new billing cycle starts.
- **Smart alerts:** computed client-side in `useAlerts.ts` from current budget state — no backend required.
- **Excel import:** handled entirely client-side via ExcelJS — no file upload to a server.

## Core Domain Types

- `FinancialProfile` — net monthly income, savings goal (fixed amount or % of income), billing cutoff day
- `Category` — name, type (`fixed` | `dynamic`), monthly spending limit, color, icon
- `Expense` — categoryId, amount, description, date (ISO), type (`fixed` | `dynamic`), synced flag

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
| 3 | Budget categories + fixed expenses | Ivan | 🔲 Up next | `ivan/budget-categories` |
| 4 | Expense logging (fast-input UI) | Ariam | 🔲 Up next | `ariam/expense-logging` |
| 5 | Dashboard (real-time overview + smart alerts) | Ariam | 🔲 Blocked by 3 & 4 | `ariam/dashboard` |
| 6 | History & analytics (charts, month-over-month) | Ivan | 🔲 Blocked by 3 & 4 | `ivan/history` |
| 7 | Auth + Supabase cloud sync | Together | 🔲 Backend phase | — |
| 8 | Excel import | Together | 🔲 Backend phase | — |
| 9 | Month-end summary (auto-generated) | Together | 🔲 Backend phase | — |

## Environment Variables

Copy `.env.example` to `.env.local` and fill in Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Key Decisions & Constraints

- Use `--webpack` flag always — never remove it from dev/build scripts.
- Do not edit files inside `src/components/ui/` manually — use `npx shadcn add <component>` instead.
- `public/sw.js` and `public/workbox-*.js` are auto-generated at build time — do not commit them.
- Billing cycle is user-defined (not calendar month) — always use `billingCutoffDay` from `FinancialProfile` when calculating "current month" ranges.
- Keep all financial math in `lib/utils/calculations.ts` for consistency and testability.
