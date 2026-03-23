# Testing Flow Diagram

## Overall Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Rocky-Fi PWA (Offline-First)                  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  React Components                         │  │
│  │  (/login, /settings, /expenses, etc.)                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ↑                                       │
│  ┌────────────────────────┴───────────────────────────────┐  │
│  │              Hooks (useSync, useProfile, etc.)         │  │
│  │  • useSync() → auto-triggers sync on mount & auth       │  │
│  │  • useProfile() → read/write from Dexie               │  │
│  │  • useExpenses() → read/write from Dexie              │  │
│  └──────────────────────────────────────────────────────┘  │
│                      ↓                                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Dexie (IndexedDB) — Source of Truth           │  │
│  │  expenses, categories, profile, accounts, etc.          │  │
│  │  ALL reads/writes go here FIRST (no waiting for cloud)  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                      ↕                                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Sync Logic (sync.ts)                            │  │
│  │  • pushProfile() — upsert to cloud                      │  │
│  │  • pushExpenses() — push unsynced items                 │  │
│  │  • pullFromCloud() — pull on new device                │  │
│  │                                                           │  │
│  │  Runs in background (async, no UI blocking)             │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                      ↓
         ┌────────────────────────┐
         │   Supabase (Cloud)     │
         │  profiles table        │
         │  expenses table        │
         │  (RLS enforced)        │
         └────────────────────────┘
```

---

## Test 1: Login Flow

```
User at /login
        ↓
Click "Continue with Google"
        ↓
useClient() signInWithOAuth({ provider: "google" })
        ↓
Redirect to Google auth
        ↓
User authenticates with Google
        ↓
Google redirects to /api/auth/callback?code=...&state=...
        ↓
exchangeCodeForSession(code)
        ↓
Session cookie stored (sb-access-token, sb-refresh-token)
        ↓
Redirect to / (home/dashboard)
        ↓
useSync() hook detects session exists
        ↓
PASS ✅ if: dashboard loads, session cookies visible, no errors
```

---

## Test 2: Profile Sync

```
User signed in at /settings/profile
        ↓
Edit profile (name, income, etc.)
        ↓
Click "Save"
        ↓
updateProfile() saves to Dexie immediately
        ↓
useSync() runs in background
        ↓
pushProfile(supabase, userId, profile) called
        ↓
Supabase upserts to profiles table
        ↓
useSync() updates lastSyncedAt
        ↓
/settings shows "Last synced [time]"
        ↓
PASS ✅ if: profile appears in Supabase dashboard
```

---

## Test 3: Expense Sync

```
User at /expenses (signed in)
        ↓
Add expense (amount, description, date, category)
        ↓
Submit form
        ↓
addExpense() saves to Dexie with synced: false
        ↓
Expense appears in list immediately
        ↓
useSync() runs pushExpenses() in background
        ↓
Query Dexie: WHERE synced !== true
        ↓
Batch upsert to Supabase (with local_id = Dexie id)
        ↓
Update Dexie: SET synced: true for synced items
        ↓
PASS ✅ if: expense appears in Supabase with correct amount & date
```

---

## Test 4: Offline-First Works

```
User NOT signed in
        ↓
Go to /settings/profile
        ↓
Create a profile (income, currency, etc.)
        ↓
Save
        ↓
useSync() checks: no user, skip sync
        ↓
Data only in Dexie, NOT in Supabase
        ↓
Go to /expenses
        ↓
Add expense
        ↓
useSync() checks: no user, skip sync
        ↓
Data only in Dexie
        ↓
Navigate around (/budget, /history) — all work
        ↓
Open DevTools → Application → IndexedDB → rocky-fi
        ↓
PASS ✅ if: all your data is in IndexedDB, app fully functional
```

---

## Test 5: Pull from Cloud

```
User signed in, has data in Supabase
        ↓
DevTools → Application → IndexedDB
        ↓
Right-click rocky-fi → Delete
        ↓
IndexedDB is now EMPTY
        ↓
BUT: Session cookie still valid (signed in)
        ↓
Refresh page
        ↓
useSync() detects: user exists but IndexedDB empty
        ↓
Calls pullFromCloud()
        ↓
Fetch profile from Supabase → insert to Dexie
        ↓
Fetch expenses from Supabase → insert to Dexie (if not already exist)
        ↓
IndexedDB now has profile + expenses again
        ↓
Dashboard loads with data
        ↓
PASS ✅ if: data is restored, matches what was in Supabase
```

---

## Test 6: Sign Out

```
User at /settings (signed in)
        ↓
Click "Sign Out" button
        ↓
signOut() called
        ↓
supabase.auth.signOut()
        ↓
Session cookie removed
        ↓
useSync() detects SIGNED_OUT event
        ↓
Clears lastSyncedAt, isSyncing, error
        ↓
Router redirects to /login
        ↓
DevTools → Cookies
        ↓
PASS ✅ if: sb-* cookies are gone, /login shows
```

---

## Test 7: Sync State UI

```
User signed in
        ↓
Clear IndexedDB (simulate new device)
        ↓
Refresh page
        ↓
useSync() runs, calls pullFromCloud()
        ↓
Go to /settings
        ↓
See spinning icon (RefreshCw with animate-spin)
        ↓
After 2-3 seconds, spinner stops
        ↓
Shows "Last synced [current time]"
        ↓
PASS ✅ if: spinner appears and disappears, timestamp updates
```

---

## Data State Machine

```
                ┌─────────────────┐
                │   Signed Out    │
                └────────┬────────┘
                         │
                    Sign in with Google
                         ↓
        ┌────────────────────────────────┐
        │  Check IndexedDB               │
        └────┬──────────────────┬────────┘
             │                  │
        Has data?          No data?
             │                  │
             ↓                  ↓
      ┌────────────┐      ┌──────────────┐
      │  Just sync │      │ pullFromCloud│
      │  push ops  │      │ (first time)  │
      └────────────┘      └──────────────┘
             │                  │
             └────────┬─────────┘
                      ↓
            ┌──────────────────┐
            │  Signed In       │
            │  Syncing Active  │
            └────────┬─────────┘
                     │
           Background sync runs:
        • pushProfile (whenever updated)
        • pushExpenses (whenever new)
                     │
                     ↓
      ┌─────────────────────────┐
      │  lastSyncedAt updates   │
      │  isSyncing = true/false │
      │  UI updates with status │
      └─────────────────────────┘
```

---

## Debugging Checklist

If a test fails, check:

**Test 1 (Login) fails?**
- [ ] Google OAuth enabled in Supabase?
- [ ] `.env.local` has correct Supabase URL/key?
- [ ] Session cookies visible in DevTools?

**Test 2 (Profile sync) fails?**
- [ ] `profiles` table exists in Supabase?
- [ ] RLS policies created correctly?
- [ ] Run: `SELECT * FROM profiles WHERE user_id = '<your-id>';`

**Test 3 (Expense sync) fails?**
- [ ] `expenses` table exists?
- [ ] `unique(user_id, local_id)` constraint created?
- [ ] Run: `SELECT * FROM expenses WHERE user_id = '<your-id>';`

**Test 4 (Offline) fails?**
- [ ] IndexedDB table exists? (DevTools → Application → IndexedDB)
- [ ] Data persists after refresh?

**Test 5 (Pull from cloud) fails?**
- [ ] Session still valid after clearing IndexedDB?
- [ ] Supabase has data for you?
- [ ] Check browser console for `pullFromCloud()` errors

**Test 6 (Sign out) fails?**
- [ ] Session cookies cleared?
- [ ] Check browser console for `signOut()` errors

**Test 7 (Sync UI) fails?**
- [ ] `isSyncing` state updating in component?
- [ ] `lastSyncedAt` timestamps valid?

---

## Success Criteria

All 7 tests pass when:
1. ✅ Login with Google works
2. ✅ Profile syncs to Supabase
3. ✅ Expenses sync to Supabase
4. ✅ App works offline without signing in
5. ✅ Pulling from cloud on new device works
6. ✅ Sign out clears session
7. ✅ Sync status UI updates correctly

**Then Phase 1 is complete!** 🚀
