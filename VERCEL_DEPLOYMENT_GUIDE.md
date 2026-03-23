# Vercel Deployment — Step-by-Step Visual Guide

## 📍 After `vercel deploy --prod`

You'll see output like this:

```
✓ Linked to ariamsalazar/rocky-fi-project
✓ Inspecting files for deployment...
✓ Compiled successfully
✓ Uploading 234 files with Gzip compression...

✅ Production: https://rocky-fi-xyz.vercel.app
📝 Committed: abc123def456
🔗 https://vercel.com/ariamsalazar/rocky-fi-project/deployments
```

**Copy that URL: `https://rocky-fi-xyz.vercel.app`**

---

## 🌐 Your App is Live!

Open in browser:
```
https://rocky-fi-xyz.vercel.app/
```

You should see the Rocky-Fi dashboard!

---

## ⚙️ Next: Set Environment Variables

### In Vercel Dashboard:

1. Go to **https://vercel.com/dashboard**
2. Click your **rocky-fi** project
3. Go to **Settings** → **Environment Variables**
4. Add these two variables:

| Variable Name | Value | Environment |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key-here` | Production |

5. Click **Save**

### Then Redeploy:

```bash
vercel deploy --prod
```

---

## ✅ Test Your Live App

### Test 1: Sign In
1. Go to `https://rocky-fi-xyz.vercel.app/login`
2. Click "Continue with Google"
3. Should redirect back to dashboard after auth

### Test 2: Create Profile
1. Go to `https://rocky-fi-xyz.vercel.app/settings`
2. Click settings icon (gear) → "Financial Profile"
3. Enter income, savings goal, etc.
4. Click "Save"

### Test 3: Add Expense
1. Go to `https://rocky-fi-xyz.vercel.app/expenses`
2. Add a new expense
3. Go to `/settings` → should show "Last synced [time]"
4. Check Supabase dashboard → expense should be there

---

## 📊 Monitor Your Deployment

### Vercel Dashboard
- **URL**: https://vercel.com/dashboard
- **View logs**: Click project → **Deployments** tab
- **Check health**: Look for ✅ or ❌ status

### Supabase Dashboard
- **URL**: https://supabase.com
- **Check tables**: Navigate to your project → Tables
- **View data**: Click `profiles` or `expenses` to see synced data

---

## 🔗 Share Your App

Once live, share this link:
```
https://rocky-fi-xyz.vercel.app
```

Others can:
- Sign in with Google
- Use the app fully offline
- Data syncs when connected

---

## 🚨 Troubleshooting

### "Sign in doesn't work"
```
❌ Check:
  • Is Google OAuth enabled in Supabase?
  • Are env vars set in Vercel (not just .env.local)?
  • Browser console for errors (F12)
```

### "Data doesn't sync"
```
❌ Check:
  • Are env vars set (NEXT_PUBLIC_SUPABASE_* )?
  • Do Supabase tables exist (profiles, expenses)?
  • Are RLS policies created?
  • Browser console for sync errors
```

### "App shows 404 or blank page"
```
❌ Check:
  • Wait 2 minutes (Vercel might still be building)
  • Check Vercel logs for build errors
  • Verify all files were pushed to git
```

---

## ✨ Success Checklist

- [ ] `vercel deploy --prod` completes without errors
- [ ] You get a production URL
- [ ] App loads at that URL
- [ ] Env vars are set in Vercel (not just local)
- [ ] Sign in with Google works
- [ ] Data syncs to Supabase
- [ ] `/settings` shows email + sync time

**All checked? 🎉 You're live!**

---

## 📱 Test on Mobile

Your app is a PWA (Progressive Web App):

1. Open on mobile: `https://rocky-fi-xyz.vercel.app`
2. Tap "Add to Home Screen" (iOS) or menu → "Install app" (Android)
3. Works offline! ✅

---

## 🔄 Updates

Every time you push to main (if using Git):

```bash
git push origin main
```

Vercel auto-deploys in ~2 minutes. You'll see status in Vercel dashboard.

Manual redeploy:
```bash
vercel deploy --prod
```

---

## 📞 Need Help?

- **Vercel docs**: https://vercel.com/docs
- **Supabase docs**: https://supabase.com/docs
- **Check Vercel logs**: Dashboard → Project → Deployments → Click deployment → Logs tab
