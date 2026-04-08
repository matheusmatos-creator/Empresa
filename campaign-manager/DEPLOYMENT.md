# CampaignLinks — Deployment Guide

## Stack
- **Frontend**: Next.js 15 (App Router) + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **Hosting**: Vercel (recommended)

---

## 1. Supabase Setup

### 1.1 Create a project
1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a name, region, and database password

### 1.2 Run the schema
1. Open **SQL Editor** in Supabase dashboard
2. Paste the contents of `supabase/schema.sql` and click **Run**

### 1.3 Configure Auth
1. Go to **Authentication → Providers → Email**
2. Ensure **Email provider** is enabled
3. (Optional) Disable "Confirm email" during development:
   **Authentication → Settings → Disable email confirmations**

### 1.4 Get credentials
From **Project Settings → API**:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Local Development

```bash
# 1. Clone the repo and enter the project folder
cd campaign-manager

# 2. Copy the env example
cp .env.local.example .env.local

# 3. Fill in your Supabase credentials in .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# 4. Install dependencies
npm install

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 3. Deploy to Vercel

### 3.1 Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USER/campaign-manager.git
git push -u origin main
```

### 3.2 Import to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Add **Environment Variables**:
   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
4. Click **Deploy**

### 3.3 Set Auth Redirect URL
In Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/auth/callback`

---

## 4. Features Overview

| Feature | Details |
|---|---|
| Authentication | Email/password via Supabase Auth |
| Add Campaign | Name, link (URL), category, description, tags |
| View Campaigns | Sortable table with all fields |
| Open Link | Click campaign name → opens in new tab |
| Copy Link | One-click copy with visual feedback |
| Search | Full-text across name, link, description, tags |
| Category Filter | Dropdown filter (Email, Paid Ads, SEO, etc.) |
| Tag Filter | Clickable tag pills for quick filtering |
| Delete Campaign | Per-row delete with confirmation |
| Stats Cards | Total campaigns, top category, unique tags |
| Row-Level Security | Each user sees only their own campaigns |

---

## 5. Project Structure

```
campaign-manager/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx       # Login page
│   │   ├── signup/page.tsx      # Signup page
│   │   └── callback/route.ts   # OAuth callback
│   ├── dashboard/
│   │   ├── page.tsx             # Server component (data fetch)
│   │   └── DashboardClient.tsx  # Client dashboard shell
│   ├── layout.tsx
│   └── page.tsx                 # Redirects to /auth/login
├── components/
│   ├── CampaignModal.tsx        # Add campaign modal
│   ├── CampaignTable.tsx        # Sortable data table
│   └── StatsCard.tsx            # Stat summary cards
├── lib/supabase/
│   ├── client.ts                # Browser Supabase client
│   └── server.ts                # Server Supabase client
├── types/index.ts               # TypeScript types
├── middleware.ts                 # Auth route protection
├── supabase/schema.sql          # Database schema + RLS
└── .env.local.example           # Env variable template
```
