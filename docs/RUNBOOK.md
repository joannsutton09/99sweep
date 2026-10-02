# 99sweepstakes.com – Operational Runbook

This runbook serves as the day-to-day operating guide for developers, product managers, and site administrators managing `99sweepstakes.com`.

---

## 1. Environment Variable Reference

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://99sweepstakes.com` | Base URL used for canonical SEO links, Open Graph tags, and sitemaps. |
| `NEXT_PUBLIC_SUPABASE_URL` | Staging/Prod | `https://xyz.supabase.co` | Supabase project API endpoint. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Staging/Prod | `eyJ...` | Supabase anonymous API public key. |
| `SUPABASE_SERVICE_ROLE_KEY` | No (server only) | `eyJ...` | Elevated backend key for migrations or server actions. |
| `NODE_ENV` | Yes | `production` / `development` | Node execution environment. |

---

## 2. Managing Database Migrations & Rollbacks

### Creating a Migration
All database migrations reside under `supabase/migrations/`:
```bash
supabase migration new <descriptive_name>
```
Edit the newly generated SQL file in `supabase/migrations/` and test locally:
```bash
supabase db reset
```

### Applying Migrations to Remote Environments
```bash
supabase db push --project-ref <project-ref>
```

### Rollback Strategy
1. **Schema Rollback**: Prepare a compensating SQL migration reverting specific columns/tables.
2. **Point-In-Time Recovery (PITR)**: If data corruption occurs in production, use Supabase Dashboard -> **Database -> Backups -> Point-In-Time Recovery** to restore to any minute within the last 7 days.

---

## 3. How to Edit Marketing & Legal Content

All site copy is strictly isolated in `src/content/*.ts` and must **never** be hard-coded into JSX components:

| Content File | What It Controls | Notes |
|---|---|---|
| `src/content/site.ts` | Home page hero, stats ticker, trust points, referral section, CTA banner copy. | Edit text or stats here; changes reflect across all components using this copy. |
| `src/content/faqs.ts` | Frequently asked questions for Home, About, and Affiliates. | Answers marked with `isDraft: true` display a visible "Answer pending" status in dev. |
| `src/content/games-data.ts` | Game catalogue metadata (12 titles), RTP values, genres, badges, specs, features. | Add or update game specs and descriptions here. |
| `src/content/blog.ts` | Blog post summaries, categories, publication dates, and article bodies. | Add new posts to `blogPosts` array; slug defines URL route. |
| `src/content/affiliate.ts` | Commission calculator multiplier (`AVG_MONTHLY_COMMISSION_PER_PLAYER = 12.5`), benefits, FAQs. | Adjust calculator baseline assumptions here. |
| `src/content/promotions.ts` | Daily Free Spin rewards, promotional cards, bonus text. | Wheel prize labels and terms text. |
| `src/content/legal-documents.ts`| Verbatim legal text for `/privacy`, `/terms`, `/responsible-play`, etc. | Replace draft sections with approved counsel text. |
| `src/content/legal-claims.ts` | Master register of promotional and marketing claims. | Cross-referenced against `docs/CLAIMS_REGISTER.md`. |

---

## 4. Territory & Geo-Gate Management

Restricted US jurisdictions are configured in `src/config/restricted-states.ts`:

```typescript
export const DEFAULT_RESTRICTED_STATES: string[] = [
  'WA', // Washington
  'ID', // Idaho
  'NV', // Nevada
  'MI', // Michigan
  // Add newly restricted states here as state legislation evolves
];
```

To add or remove restricted states:
1. Update `DEFAULT_RESTRICTED_STATES` with the two-letter state code.
2. Deploy to staging and test via URL override: `https://staging.99sweepstakes.com/?geo_state=XX`.
3. Verify that restricted visitors see `/not-available` and unrestricted visitors access the full site.

---

## 5. Deployment Rollbacks (Instant Recovery)

If a deployment introduces a critical issue:
1. Go to the [Vercel Dashboard](https://vercel.com/dashboard) -> `99sweepstakes` project.
2. Click **Deployments**.
3. Locate the previous stable production deployment.
4. Click the three dots (`...`) -> **Promote to Production** or **Rollback**.
5. Traffic will immediately switch to the prior stable bundle in under 5 seconds with zero downtime.

---

## 6. Phase 9 Guardrails (Strict Reminder)

> **CRITICAL LEGAL NOTICE**:
> Phase 9 features (real-money wallet ledger, real coin purchase gateways, crypto/bank payout redemptions, third-party game engine iframes) remain strictly gated.
> Do NOT enable real financial transactions until owner and sweepstakes legal counsel provide written sign-off and compliant terms of service.
