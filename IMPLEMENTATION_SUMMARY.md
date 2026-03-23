# Auth + Supabase Cloud Sync — Implementation Summary

## ✅ Phase 1 Complete (Profile & Expenses)

All code is written, TypeScript compiles successfully, and the app is ready to test.

---

## What Was Built

### 1. OAuth Authentication (Google)
- **File:** [src/app/(auth)/login/page.tsx](src/app/(auth)/login/page.tsx)
- **What it does:** Clean sign-in screen with Google OAuth button
- **Flow:** User clicks button → Supabase OAuth flow → redirects to `/api/auth/callback?code=...` → exchanges code for session → redirects to `/`

### 2. OAuth Callback Handler
- **File:** [src/app/api/auth/callback/route.ts](src/app/api/auth/callback/route.ts)
- **What it does:** Exchanges PKCE code for session cookie (SSR-safe via `@supabase/ssr`)
- **Why:** Required for Supabase PKCE flow to work

### 3. Signup Redirect
- **File:** [src/app/(auth)/signup/page.tsx](src/app/(auth)/signup/page.tsx)
- **What it does:** Redirects to `/login` (OAuth handles both sign-up and sign-in)

### 4. Sync Logic (Core)
- **File:** [src/lib/supabase/sync.ts](src/lib/supabase/sync.ts)
- **Three functions:**
  - `pushProfile(supabase, userId, profile)` — upsert profile to Supabase
  - `pushExpenses(supabase, userId)` — push all unsynced expenses, mark them synced
  - `pullFromCloud(supabase, userId)` — pull profile + expenses on new device (local wins)

### 5. Sync Hook (React)
- **File:** [src/lib/hooks/sync/useSync.ts](src/lib/hooks/sync/useSync.ts)
- **What it does:**
  - Initializes Supabase session on mount
  - Pulls from cloud if device is new (empty IndexedDB)
  - Listens for auth state changes (auto-syncs on sign-in)
  - Exposes: `syncNow()`, `signOut()`, `user`, `isSyncing`, `lastSyncedAt`
- **Auto-trigger:** Runs every time user opens app or signs in

### 6. App Shell Integration
- **File:** [src/app/(app)/layout.tsx](src/app/(app)/layout.tsx)
- **What it does:** Calls `useSync()` so sync is always active in the app
- **Side effect:** Keeps data in sync whenever app is open

### 7. Settings UI (Auth Section)
- **File:** [src/app/(app)/settings/page.tsx](src/app/(app)/settings/page.tsx)
- **What it does:**
  - If **not signed in:** Shows "Sync across devices" banner + "Sign in with Google" button
  - If **signed in:** Shows email, last synced time, "Sync Now" button, "Sign Out" button
- **Sync status:** Shows spinning icon while syncing

---

## Data Flow

### Signing In (First Time)

```
User clicks "Sign in" → Google auth → /api/auth/callback?code=...
→ exchangeCodeForSession() stores session in cookie
→ useSync() detects new session
→ calls pullFromCloud() to sync profile + expenses from Supabase
→ IndexedDB now has all cloud data
→ User sees dashboard with their data
```

### Adding Data (While Signed In)

```
User adds expense at /expenses
→ saved to IndexedDB with synced: false
→ useSync() runs in background
→ calls pushExpenses() → upserts to Supabase
→ marks expense synced: true in IndexedDB
→ user sees "Last synced [time]" in /settings
```

### New Device (Signed In)

```
User has session cookie (still valid)
→ clears IndexedDB to simulate new device
→ refreshes browser
→ useSync() detects session but empty IndexedDB
→ calls pullFromCloud()
→ fetches profile + expenses from Supabase
→ inserts into IndexedDB
→ user sees all their data again
```

### Signing Out

```
User clicks "Sign Out"
→ signOut() clears session cookie
→ useSync() detects SIGNED_OUT event
→ clears sync state
→ user is redirected to /login
```

---

## Architecture Decisions

### Offline-First with Optional Sync
- All reads/writes go to **Dexie (IndexedDB) first** — no waiting for cloud
- Sync happens in **background** — doesn't block UI
- Works fully offline — cloud is optional

### Local Always Wins
- If same expense exists on two devices, **local data is authoritative**
- Prevents complex conflict resolution
- Supabase acts as backup/cross-device sync, not source of truth

### `synced` Flag
- Tracks which records need to be pushed to Supabase
- Only expenses that are `synced: false` are pushed
- Profile is always upserted (no flag needed — single record)

### Pull on New Device
- When user signs in on a new device with empty IndexedDB, we pull everything
- Subsequent syncs only push (new expenses) to avoid overwriting local changes
- Simple and predictable

---

## Files Changed/Created

### New Files
- `src/app/(auth)/login/page.tsx` — Login UI
- `src/app/api/auth/callback/route.ts` — OAuth callback
- `src/lib/supabase/sync.ts` — Sync logic
- `src/lib/hooks/sync/useSync.ts` — Sync hook
- `AUTH_SYNC_TESTING.md` — Detailed testing guide
- `TESTING_CHECKLIST.md` — Quick checklist

### Modified Files
- `src/app/(auth)/signup/page.tsx` — Redirect to login
- `src/app/(app)/layout.tsx` — Wire up useSync hook
- `src/app/(app)/settings/page.tsx` — Add auth UI section

### Unchanged (Existing Infrastructure)
- `src/lib/supabase/client.ts` — Already implemented ✓
- `src/lib/supabase/server.ts` — Already implemented ✓
- `src/lib/db/schema.ts` — Already has `synced` on expenses ✓
- All repositories, types, hooks — No changes needed ✓

---

## Build Status

✅ **TypeScript:** 0 errors
✅ **Routes:** All compile successfully
✅ **Next.js:** Production build passes

---

## Testing

See [TESTING_CHECKLIST.md](TESTING_CHECKLIST.md) for a quick 7-step test plan.

See [AUTH_SYNC_TESTING.md](AUTH_SYNC_TESTING.md) for detailed explanations of each test.

---

## Pre-Test Requirements

Before running tests, you must:

1. **Create Supabase tables:**
   ```sql
   create table profiles (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users(id) on delete cascade unique not null,
     name text,
     net_monthly_income numeric not null,
     savings_goal_type text not null,
     savings_goal_value numeric not null,
     billing_cutoff_day int not null,
     currency text not null,
     updated_at timestamptz default now()
   );

   create table expenses (
     id bigserial primary key,
     user_id uuid references auth.users(id) on delete cascade not null,
     local_id int,
     category_id int,
     amount numeric not null,
     description text,
     date text not null,
     type text not null,
     account_id int,
     source text default 'to-spend',
     created_at timestamptz default now(),
     unique(user_id, local_id)
   );

   alter table profiles enable row level security;
   alter table expenses enable row level security;

   create policy "own profile" on profiles for all using (auth.uid() = user_id);
   create policy "own expenses" on expenses for all using (auth.uid() = user_id);
   ```

2. **Enable Google OAuth** in Supabase project settings (Providers → Google)

3. **Verify `.env.local`** has Supabase credentials

4. **Run dev server:** `npm run dev`

---

## What's Next (Phase 2)

Accounts + Allocation + Savings Buckets sync follow the same pattern:
- Add `synced` flag to these tables
- Implement `pushAccounts()`, `pushAllocation()`, `pushSavingsBuckets()`
- Add to `useSync()` hook
- Add UI section to settings

---

## Notes for Reviewers

- **Session management is SSR-safe** — uses `@supabase/ssr` for proper cookie handling
- **No blocking sync** — sync is `async` and fire-and-forget
- **Type-safe** — all Supabase calls are typed via `SupabaseClient<Database>`
- **Error handling** — sync errors are caught and logged, don't crash the app
- **Fallback handling** — app works fully without Supabase (offline-first)
- **RLS enforced** — users can only see/modify their own data

---

**Ready to test!** 🚀
