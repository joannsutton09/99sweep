# 99sweepstakes.com

A pixel-accurate, high-performance, dark-themed marketing and catalogue platform for an online promotional sweepstakes casino. Built from the master Figma design specification using Next.js (App Router), TypeScript, and Tailwind CSS.

---

## 🚀 Project Status & Phased Roadmap

| Phase | Milestone Name | Status | Branch | Output & Key Deliverables |
|---|---|---|---|---|
| **Phase 0** | Foundations | ✅ Complete | `phase-0-foundations` | Scaffolding, tokens (`tokens.css`), typography (Outfit & Inter), isolated content, layout shell. |
| **Phase 1** | Design System | ✅ Complete | `phase-1-design-system` | Complete token-driven component library, `/styleguide` route, unit tests. |
| **Phase 2** | Home Page | ✅ Complete | `phase-2-home` | Full 12 Figma sections, rotated hero cards, live stats ticker, 3D glows. |
| **Phase 3** | Catalogue & Detail | ✅ Complete | `phase-3-catalogue` | `/games` (search, category tabs, 4x3 grid), `/games/[slug]` (Juwa 2.0 + 11 titles, specs table, similar games). |
| **Phase 4** | Content Pages | ✅ Complete | `phase-4-content` | `/free-spin` (interactive 500px wheel), `/affiliates` (earnings calculator), `/about` (SEO narrative), `/blog` & `/blog/[slug]`. |
| **Phase 5** | Auth & Accounts | ✅ Complete | `phase-5-auth` | `/login`, `/signup` (4-level password meter, DOB >= 18 gate), `/forgot-password`, `/verify-email`, `/account` dashboard. |
| **Phase 6** | Compliance Scaffolding | ✅ Complete | `phase-6-compliance` | Cookie banner + modal, geo-gate middleware, 7 legal page shells (`noindex`), `docs/CLAIMS_REGISTER.md`. |
| **Phase 7** | Polish, A11y & SEO | ✅ Complete | `phase-7-polish` | Responsive drawer (360-1440px), focus rings, dynamic `sitemap.xml`, `robots.txt`, JSON-LD schemas, typed analytics. |
| **Phase 8** | QA & Launch Prep | ✅ Complete | `phase-8-qa` | Branded 404 & 500 error boundaries, security headers (CSP/HSTS), Playwright E2E suite, `docs/DEPLOY.md`, `docs/RUNBOOK.md`. |
| **Phase 9** | Real Transactions | 🔒 **GATED** | — | Real wallet mechanics, payment gateways, and cash redemptions strictly gated pending legal counsel approval. |

---

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Standalone/Serverless)
- **Language**: TypeScript 5 (Strict Mode)
- **Styling**: Tailwind CSS v4 + Design Tokens (`src/styles/tokens.css`)
- **Typography**: Google Fonts via `next/font` (Outfit 400–900 & Inter 400–800)
- **Form & Validation**: Zod schema validation on client and server
- **Quality Gates**: ESLint, Prettier, Vitest (11 test suites, 45 tests), Playwright E2E
- **Database / Auth**: Supabase PostgreSQL & Auth scaffolding

---

## 📚 Documentation Index

- [docs/BUILD_GUIDE.md](docs/BUILD_GUIDE.md): Master build guide and pixel-accurate Figma specifications.
- [docs/CLAIMS_REGISTER.md](docs/CLAIMS_REGISTER.md): Compliance claims inventory and legal review tracker.
- [docs/DEPLOY.md](docs/DEPLOY.md): Staging and production deployment procedures for Vercel and Supabase.
- [docs/RUNBOOK.md](docs/RUNBOOK.md): Operational guide for migrations, rollbacks, content editing, and environment variables.

---

## 🏃 Quick Start

### Prerequisites
- Node.js >= 20.0.0
- pnpm >= 9.0.0

### Installation & Setup
```bash
# Clone the repository
git clone https://github.com/sirajiasol/99sweepstakes.git
cd 99sweepstakes

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env.local
```

### Development & Quality Commands
```bash
# Start local development server (http://localhost:3000)
pnpm dev

# Run ESLint
pnpm lint

# Run TypeScript type check
pnpm typecheck

# Run Vitest unit tests (45 tests passing)
pnpm test

# Run Playwright E2E tests
pnpm test:e2e

# Run optimized production build (43 routes prerendered)
pnpm build
```

---

## ⚖️ Legal & Regulatory Guardrails

This project models a dual-virtual-currency promotional sweepstakes casino (Gold Coins & Sweeps Coins) in compliance with US promotional sweepstakes principles:
1. **No Purchase Necessary**: Free virtual coins are offered through daily login spins and postal requests.
2. **Age Gated**: Minimum age of 18 is enforced during registration.
3. **Geo Gated**: Visitors from restricted states (e.g., WA, ID, NV, MI) are redirected to `/not-available`.
4. **Draft Legal Text**: All legal documents (`/privacy`, `/terms`, `/responsible-play`, etc.) are rendered with visible "Draft – Pending Legal Review" notices and excluded from search indexes (`noindex`).
