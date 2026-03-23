# Auth + Sync Testing Guide

## Prerequisites

1. **Supabase tables created** — Run the SQL from the implementation summary (profiles + expenses tables with RLS)
2. **Google OAuth configured** — Enable Google as an auth provider in Supabase project settings
3. **Environment variables set** — `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Dev server running** — `npm run dev`

---

## Test Scenarios

### ✅ Test 1: Login Flow

**What to test:** Google OAuth sign-in redirects correctly

1. Navigate to `http://localhost:3000/login`
2. Click "Continue with Google"
3. You'll be redirected to Google login
4. After authenticating, you should be redirected back to `/` (home/dashboard)
5. Check browser console — no errors
6. Open DevTools → Application → Cookies — look for `sb-*` session cookies (Supabase session)

**Expected result:** Logged in, session cookie present, dashboard loads

---

### ✅ Test 2: Profile Sync (Push)

**What to test:** User profile is pushed to Supabase when signed in

1. Complete Test 1 (be signed in)
2. Navigate to `/settings/profile`
3. Update your profile (name, income, etc.) and save
4. Go to `/settings` (Profile tab)
5. Look for the sync section — should show:
   - Your email address
   - Last synced time
   - "Sync Now" button

6. Open Supabase dashboard → SQL Editor and run:
   ```sql
   select * from profiles where user_id = '<your-user-id>';
   ```
   (You can find your user ID from the auth.users table)

**Expected result:** Your profile data appears in the Supabase `profiles` table

---

### ✅ Test 3: Expense Sync (Push)

**What to test:** Expenses are pushed to Supabase when signed in

1. Be signed in (Test 1)
2. Go to `/expenses`
3. Add a new expense (any category, amount, description)
4. Submit the form
5. In DevTools → Console, you should see no errors
6. Go back to `/settings` and click "Sync Now" button
7. Wait for the button to stop showing "Syncing..."
8. Open Supabase dashboard and run:
   ```sql
   select * from expenses where user_id = '<your-user-id>';
   ```

**Expected result:** Your new expense appears in the Supabase `expenses` table with `local_id` matching your Dexie id

---

### ✅ Test 4: Offline-First Still Works (No Sign-In)

**What to test:** App works offline without ever signing in

1. **Don't sign in** — close the login tab or navigate away
2. Go to `/` (dashboard)
3. Create a profile at `/settings/profile`
4. Add expenses at `/expenses`
5. Navigate around — everything should work normally
6. Open DevTools → Application → IndexedDB → rocky-fi — you'll see all your data locally
7. Go to `/settings` — the sync section should show "Sign in to sync across devices"

**Expected result:** Fully functional offline, no errors, local data persists

---

### ✅ Test 5: Pull from Cloud (New Device Simulation)

**What to test:** Signing in on a "new device" pulls profile and expenses from cloud

**Setup:**
1. Complete Test 2 and Test 3 (have data in Supabase)
2. Be signed in

**Test:**
1. Open DevTools → Application → IndexedDB
2. Right-click `rocky-fi` database → Delete
3. Refresh the page
4. IndexedDB is now empty, but you're still signed in (session cookie is still valid)
5. The app should automatically run `pullFromCloud()`
6. Open DevTools → Application → IndexedDB → rocky-fi
7. Check the tables — your profile and expenses should be back

**Expected result:** Profile and expenses are restored from Supabase

---

### ✅ Test 6: Sign Out

**What to test:** Sign out clears session and removes sync UI

1. Be signed in
2. Go to `/settings`
3. Click "Sign Out" button
4. You should be redirected to `/login`
5. Check DevTools → Cookies — `sb-*` session cookies should be gone
6. Navigate back to `/settings` (if you can bypass auth)
7. The sync section should show "Sign in to sync across devices" again

**Expected result:** Session cleared, sync UI removed, you're logged out

---

### ✅ Test 7: Sync State UI (isSyncing indicator)

**What to test:** UI shows sync status while syncing

1. Be signed in with some data in Supabase
2. Clear IndexedDB (Test 5)
3. Refresh the page
4. Go to `/settings`
5. Look at the sync section — you should briefly see a spinning refresh icon next to your email
6. After a few seconds, it should stop spinning and show the synced timestamp

**Expected result:** Sync spinner appears and disappears, UI updates correctly

---

### ✅ Test 8: Auto-Sync on Sign-In

**What to test:** Sync runs automatically when user signs in

1. Be signed out
2. Add an expense while offline (don't sign in)
3. Now sign in with Google
4. Wait 2-3 seconds
5. Open Supabase dashboard and check the `expenses` table — the offline expense should NOT appear

**Expected:** Only expenses created AFTER sign-in are synced (we don't auto-push pre-signin offline data)

**Note:** This is correct behavior — offline-first means pre-signin data stays local unless explicitly synced

---

## Debugging Tips

### Check if data is syncing:

**Browser Console:**
```javascript
// In any page, run:
const { createClient } = await import("/lib/supabase/client.js");
const supabase = createClient();
const { data: { user } } = await supabase.auth.getUser();
console.log("Current user:", user);

// Check IndexedDB:
const db = await import("/lib/db/schema.js");
const expenses = await db.db.expenses.toArray();
console.log("Local expenses:", expenses);
```

### Check Supabase RLS:

If you can't see data in Supabase tables, it might be RLS blocking. Run:
```sql
-- Disable RLS temporarily to debug
alter table profiles disable row level security;
alter table expenses disable row level security;

-- Check if data appears
select * from profiles;
select * from expenses;

-- Re-enable RLS
alter table profiles enable row level security;
alter table expenses enable row level security;
```

### Check session:

```javascript
const supabase = createClient();
const { data: { session } } = await supabase.auth.getSession();
console.log("Session:", session);
```

---

## Troubleshooting

### "Error: Failed to sync profile"
- Check Supabase RLS policies — make sure they're created correctly
- Check if Google OAuth is enabled in Supabase project settings
- Check if `.env.local` has correct Supabase credentials

### "User shows as signed in but no sync happens"
- Check browser console for errors
- Check if `profiles` table exists in Supabase
- Run Test 7 again — sync might be happening silently

### "Expenses don't appear in Supabase after sync"
- Check if the expense has `synced: false` in IndexedDB
- Check Supabase RLS — make sure you're only seeing YOUR expenses
- Check if `expenses` table exists and has the right columns

### "Pull from cloud doesn't work"
- Check if Supabase has any data for you (Test 6 setup)
- Check if session is still valid after clearing IndexedDB
- Look at browser console for `pullFromCloud()` errors

---

## Happy Testing! 🚀

Once all tests pass, Phase 1 is complete and we can move to Phase 2 (Accounts + Allocation + Savings Buckets sync).
