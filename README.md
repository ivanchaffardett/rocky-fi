# Rocky-Fi

Personal finance PWA built with Next.js 16, Tailwind CSS v4, and Dexie.js. Features offline-first architecture, real-time budget tracking, expense logging, and savings goal monitoring — with optional Supabase cloud sync and multi-currency support.

**Live app:** [rocky-fi.vercel.app](https://rocky-fi.vercel.app)

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Local DB:** Dexie.js (IndexedDB)
- **Cloud / Auth:** Supabase (optional — local-first, sync on sign-in)
- **PWA:** @ducanh2912/next-pwa

## Getting Started

```bash
cp .env.example .env.local  # add your Supabase credentials
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
