# Rocky-Fi Deployment Checklist

## Pre-Deployment (Must Complete)

### Backend Setup
- [ ] **Supabase Project** — Create at supabase.com
- [ ] **Supabase Tables** — Run SQL (profiles, expenses tables)
- [ ] **RLS Policies** — Enable row-level security on both tables
- [ ] **Google OAuth** — Enable in Supabase → Authentication → Providers

### Environment Variables
- [ ] **NEXT_PUBLIC_SUPABASE_URL** — Copy from Supabase project settings
- [ ] **NEXT_PUBLIC_SUPABASE_ANON_KEY** — Copy from Supabase project settings
- [ ] **.env.local** — File created with both variables

### Code Quality
- [ ] **TypeScript Check** — `npx tsc --noEmit` (0 errors)
- [ ] **Build Success** — `npm run build` (no errors)
- [ ] **No Console Errors** — `npm run dev` → check browser console

### Testing (Optional but Recommended)
- [ ] **Login Works** — Sign in with Google
- [ ] **Profile Syncs** — Data appears in Supabase
- [ ] **Expenses Sync** — Add expense → appears in Supabase
- [ ] **Offline Works** — App functions without sign-in

---

## Deployment Steps (Detailed)

### 1. Build Locally
```bash
npm run build
```
✅ Should complete in ~60s with no errors

### 2. Deploy to Vercel

#### Option A: CLI Deploy (Fast)
```bash
# Install Vercel CLI (if not already)
npm install -g vercel

# Deploy to production
vercel deploy --prod
```

**What happens:**
- Vercel asks for project confirmation
- Builds and deploys automatically
- Gives you a **production URL** (e.g., `https://rocky-fi-xyz.vercel.app`)

#### Option B: Git Push (Recommended for Continuous Deployment)
```bash
# 1. Commit your code
git add .
git commit -m "Deploy: Auth + Sync Phase 1"
git push origin main

# 2. Go to Vercel dashboard (vercel.com)
# 3. Connect your GitHub repo
# 4. Vercel auto-deploys on every push to main
```

### 3. Set Production Environment Variables (CRITICAL)

**Via Vercel Dashboard:**
1. Go to **vercel.com** → Your Project
2. Click **Settings** → **Environment Variables**
3. Add two variables:
   - **NEXT_PUBLIC_SUPABASE_URL** = `https://your-project.supabase.co`
   - **NEXT_PUBLIC_SUPABASE_ANON_KEY** = `your-anon-key-here`
4. Select **Production** environment
5. Click **Save**

**Via CLI:**
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
# Paste your Supabase URL
# Select "Production"

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# Paste your Anon Key
# Select "Production"
```

### 4. Redeploy with Environment Variables
```bash
# After setting env vars, trigger a redeploy
vercel deploy --prod
```

### 5. Find Your App URL

**You'll see output like:**
```
✅ Production: https://rocky-fi-xyz.vercel.app
```

**Or go to:**
- **Vercel Dashboard** (vercel.com) → Your project → **Deployments** tab
- Click the latest deployment
- Copy the **Production URL**

### 6. Verify Deployment
- [ ] Open `https://rocky-fi-xyz.vercel.app` in browser
- [ ] `/login` page loads (try `https://rocky-fi-xyz.vercel.app/login`)
- [ ] `/settings` shows sync UI
- [ ] Google OAuth sign-in works
- [ ] Check DevTools console — no errors
- [ ] Try adding an expense → should sync to Supabase

---

## After Deployment — Where's Your App?

### Your App URL
```
https://rocky-fi-xyz.vercel.app
```
(Replace `xyz` with your actual Vercel project name)

### Access These Pages
- **Home**: `https://rocky-fi-xyz.vercel.app/`
- **Sign In**: `https://rocky-fi-xyz.vercel.app/login`
- **Expenses**: `https://rocky-fi-xyz.vercel.app/expenses`
- **Budget**: `https://rocky-fi-xyz.vercel.app/budget`
- **History**: `https://rocky-fi-xyz.vercel.app/history`
- **Settings/Profile**: `https://rocky-fi-xyz.vercel.app/settings`

### Vercel Dashboard
**View deployment status:**
1. Go to https://vercel.com/dashboard
2. Click your **rocky-fi** project
3. See **Deployments** tab with URLs
4. View **Logs** if anything fails

### Troubleshooting After Deploy

**"App loads but sign-in doesn't work"**
- Check if env vars are set in Vercel
- Verify Supabase URL is correct (no typos)
- Check if Google OAuth is enabled in Supabase

**"Data doesn't sync"**
- Check browser console for sync errors
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Check RLS policies in Supabase are created

**"Page shows 404"**
- Check URL spelling
- Deployment might still be building (wait 2 min)
- Check Vercel logs for build errors

---

## Post-Deployment Checklist

- [ ] App loads at production URL
- [ ] Sign in with Google works
- [ ] Add an expense → syncs to Supabase
- [ ] Check `/settings` shows email + sync time
- [ ] Test on mobile (should work offline too)
- [ ] Monitor Vercel logs for errors

---

## Quick Database SQL (Copy from IMPLEMENTATION_SUMMARY.md)

```sql
-- Run in Supabase SQL Editor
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

---

## Status: Ready to Deploy ✅

- ✅ Code compiles (0 errors)
- ✅ All features built
- ✅ Offline-first works
- ✅ Sync implemented

**Just set up Supabase + env vars + deploy!**
