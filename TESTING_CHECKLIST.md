# Quick Testing Checklist

## Pre-Test Setup
- [ ] Supabase tables created (profiles + expenses + RLS policies)
- [ ] Google OAuth enabled in Supabase project settings
- [ ] `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Run `npm run dev`

## Test Order (Run in This Order)

### 1. Login Flow
- [ ] Navigate to `/login`
- [ ] Click "Continue with Google"
- [ ] Authenticate with Google
- [ ] Redirected to `/`
- [ ] Session cookies present in DevTools
- [ ] Dashboard loads without errors

### 2. Profile Sync
- [ ] Go to `/settings/profile` and update profile
- [ ] Go to `/settings` and see email + sync UI
- [ ] Click "Sync Now"
- [ ] Check Supabase `profiles` table — your profile is there
- [ ] `net_monthly_income`, `currency`, etc. match what you entered

### 3. Expense Sync
- [ ] Go to `/expenses` and add a new expense
- [ ] Go to `/settings` → click "Sync Now"
- [ ] Check Supabase `expenses` table — your expense is there
- [ ] `amount`, `description`, `date` match what you entered

### 4. Offline-First Works
- [ ] Don't sign in (log out if needed)
- [ ] Go to `/` and create a profile
- [ ] Add expenses at `/expenses`
- [ ] Everything works locally
- [ ] Open IndexedDB in DevTools — all data is there
- [ ] `/settings` shows "Sign in to sync across devices"

### 5. Pull from Cloud
- [ ] Be signed in with data in Supabase (from Test 2 & 3)
- [ ] Clear IndexedDB via DevTools
- [ ] Refresh page
- [ ] Wait 2-3 seconds
- [ ] Open IndexedDB again — profile and expenses are back
- [ ] Data matches what was in Supabase

### 6. Sign Out
- [ ] Click "Sign Out" button in `/settings`
- [ ] Redirected to `/login`
- [ ] Session cookies cleared
- [ ] Sync UI says "Sign in to sync across devices"

### 7. Sync State UI
- [ ] Be signed in
- [ ] Clear IndexedDB and refresh
- [ ] Go to `/settings`
- [ ] See spinning icon while syncing
- [ ] Icon stops spinning after data loads
- [ ] Timestamp updates to "Last synced [time]"

## Done ✅

If all tests pass, Phase 1 is complete!

Next: Phase 2 (Accounts + Allocation + Savings Buckets sync)
