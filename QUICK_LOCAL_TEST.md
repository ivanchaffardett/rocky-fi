# Quick Local Testing (Without Full Supabase Setup)

If you want to test the UI flow before setting up Supabase tables, here's a faster way:

## Option 1: Test the UI Without Syncing

You can test that the UI **appears correctly** without actually syncing data to Supabase.

### What You Can Test:
- ✅ Login page loads
- ✅ Settings page shows auth section
- ✅ Buttons render correctly
- ✅ Signed-in vs signed-out UI toggle

### What You Can't Test:
- ❌ Actually signing in with Google (Supabase still needed)
- ❌ Data syncing to cloud
- ❌ Pulling from cloud

### How to Do It:

1. **Temporarily mock the sync hook** in your component:

```tsx
// In src/app/(app)/settings/page.tsx, replace the useSync call:
const mockUser = { email: "test@example.com", id: "123" };
const { user, isSyncing, lastSyncedAt, syncNow, signOut } = {
  user: mockUser,  // Pretend user is signed in
  isSyncing: false,
  lastSyncedAt: new Date(),
  syncNow: async () => alert("Sync clicked"),
  signOut: async () => alert("Sign out clicked"),
};
```

2. Run `npm run dev`
3. Go to `/settings`
4. You'll see the "signed in" UI with email, sync button, sign out button

---

## Option 2: Test with Supabase Emulator (Local)

If you have Docker, Supabase has a local emulator.

### Setup (5 min):

```bash
# Install Supabase CLI
npm install -g supabase

# Start local Supabase (in your project root)
supabase start

# This prints:
# - Local Supabase URL (usually http://localhost:54321)
# - Anon key
# - Service role key
```

### Update .env.local:

```
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-supabase-start>
```

### Create Tables Locally:

```bash
# Use Supabase Studio (opened automatically at http://localhost:54323)
# Or run SQL via CLI:
supabase db push
```

### Test:

```bash
npm run dev
```

- Go to `/login` — you can test the full Google OAuth flow (it'll redirect back)
- Go to `/settings` — sign in/out UI works
- Add expenses — they sync to local Supabase
- Check local data: `supabase db execute "select * from expenses"`

---

## Option 3: Full Supabase Cloud (Recommended for Real Testing)

This is the recommended approach for actual testing.

### Setup (10 min):

1. **Create Supabase project:** https://supabase.com
2. **Create tables** (see IMPLEMENTATION_SUMMARY.md)
3. **Enable Google OAuth** (Supabase → Authentication → Providers → Google)
4. **Get credentials:**
   - Go to Supabase project settings
   - Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Add to `.env.local`
5. **Run `npm run dev`**
6. **Follow TESTING_CHECKLIST.md**

---

## Recommended Flow

**Start with Option 1 (UI mock)** → quickly verify the UI looks right

**Then move to Option 3 (Cloud)** → test the full sync flow end-to-end

Option 2 (Local Emulator) is great if you want to iterate without external services, but requires Docker.

---

## Testing the Auth Callback Without Google

If you want to test the `/api/auth/callback` flow without Google:

1. Get a valid Supabase auth code (ask Supabase docs or use their CLI)
2. Manually navigate to: `http://localhost:3000/api/auth/callback?code=YOUR_CODE&next=/`
3. Should exchange the code for a session and redirect

Or just test through the UI once Supabase is set up — Google OAuth is the real test.

---

## Quick Sanity Checks

```bash
# 1. Check build succeeds
npm run build

# 2. Check types
npx tsc --noEmit

# 3. Check dev server starts
npm run dev
# Then visit http://localhost:3000 — should load without errors

# 4. Navigate to key pages
# http://localhost:3000/login → Login page loads
# http://localhost:3000/settings → Settings page loads
# http://localhost:3000/expenses → Expenses page loads
```

All these should work even without Supabase setup.

---

**Pick an option above and start testing!**
