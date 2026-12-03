# 99sweepstakes.com – Staging & Production Deployment Guide

This document outlines the end-to-end deployment procedures for `99sweepstakes.com` on Vercel and Supabase.

---

## 1. System Architecture

- **Frontend & App Layer**: Next.js 16 (App Router, Turbopack, Standalone/Vercel Serverless & Edge).
- **Backend & Persistence**: Supabase (PostgreSQL 15+, Supabase Auth with Row-Level Security, Storage).
- **Edge Routing & Geo-Gating**: Next.js Edge Middleware reading standard geo headers (`x-vercel-ip-country-region`, `cf-ipcountry`).
- **CDN & Edge Cache**: Vercel Edge Network with automatic Brotli/Gzip and image optimization.

---

## 2. Prerequisites & Tooling

Before deploying, ensure you have access to:
1. **GitHub Repository**: `https://github.com/sirajiasol/99sweepstakes.git`
2. **Vercel Account & CLI**: `pnpm add -g vercel`
3. **Supabase Cloud Account & CLI**: `pnpm add -g supabase`
4. **Node.js**: `v20.x` or higher
5. **Package Manager**: `pnpm v9.x`

---

## 3. Database & Auth Setup (Supabase)

### Step 3.1: Create Project
1. Log into [Supabase Dashboard](https://app.supabase.com) and create a project named `99sweepstakes-staging` (and subsequently `99sweepstakes-prod`).
2. Select your target region (e.g., `us-east-1` for optimal US user latency).

### Step 3.2: Run Database Migrations
Link the local project to your remote Supabase instance:
```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

The migrations located in `supabase/migrations/` establish:
- `games`, `game_features`, `game_specs`, `game_similar`
- `profiles` (with minimum age gate validation)
- `favorites` (with RLS protecting user selections)
- `consents` (immutable audit trail of cookie and terms acceptances)
- `affiliate_leads` (partner lead capture)

### Step 3.3: Seed Data
Seed the catalogue with the 12 initial sweepstakes titles:
```bash
supabase db execute --file supabase/seed.sql
```

### Step 3.4: Configure Authentication
1. Go to **Authentication -> Providers**:
   - Enable **Email & Password**.
   - (Optional) Configure **Google, Apple, Facebook** OAuth credentials if active.
2. In **Email Templates**, customize verification and password reset emails to match 99sweepstakes branding.
3. Set **Site URL** to `https://staging.99sweepstakes.com` (or production).

---

## 4. Frontend Deployment (Vercel)

### Step 4.1: Import Repository
1. In Vercel, click **Add New -> Project**.
2. Select `sirajiasol/99sweepstakes`.
3. Framework Preset: **Next.js**.
4. Root Directory: `./`.
5. Build Command: `pnpm build`.
6. Output Directory: `.next`.
7. Install Command: `pnpm install`.

### Step 4.2: Configure Environment Variables
Set the following environment variables in Vercel project settings:

| Variable Name | Environment | Description |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Production / Preview | `https://99sweepstakes.com` (or preview URL) |
| `NEXT_PUBLIC_SUPABASE_URL` | All | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | All | Public Supabase anonymous API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production / Staging | Secret key for privileged backend actions (never exposed to client) |
| `NODE_ENV` | All | `production` |

### Step 4.3: Deploy
Trigger deployment by pushing to `main` (for Production) or a feature branch (for Preview):
```bash
git push origin phase-8-qa
```
Or manually via CLI:
```bash
vercel --prod
```

---

## 5. Domain & DNS Configuration

1. In Vercel Project Settings -> **Domains**:
   - Add `99sweepstakes.com` and `www.99sweepstakes.com`.
2. In your DNS provider (Cloudflare, GoDaddy, Route53):
   - **Apex (`@`)**: `A` record pointing to `76.76.21.21`.
   - **Subdomain (`www`)**: `CNAME` record pointing to `cname.vercel-dns.com`.
3. Verify SSL certificate auto-generation completes with valid Let's Encrypt / DigiCert certificates.

---

## 6. Pre-Launch Verification Checklist

- [ ] HTTP Security Headers verified (`X-Frame-Options: DENY`, `HSTS`, `nosniff`, `CSP`).
- [ ] Geo-blocking functional (visitors from WA, ID, NV, MI receive `/not-available`).
- [ ] Age verification gate enforces DOB `>= 18` on registration.
- [ ] Cookie consent preferences persist and gate analytics events.
- [ ] Sitemap loads valid XML at `/sitemap.xml` with 43+ routes.
- [ ] Robots crawl directives active at `/robots.txt`.
- [ ] Mobile responsive layout verified at 360px, 768px, 1024px, 1440px.
