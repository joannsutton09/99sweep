# 99sweepstakes.com

A dark-themed, gaming-style marketing and catalogue platform for an online promotional sweepstakes casino, built with Next.js (App Router), TypeScript, and Tailwind CSS based on the pixel-accurate Figma specification.

## 🛠 Tech Stack

- **Framework**: Next.js (App Router, React 19)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4 + Design Tokens (`src/styles/tokens.css`)
- **Typography**: Google Fonts via `next/font` (Outfit 400-900 & Inter 400-800)
- **Quality Gates**: ESLint, Prettier, Vitest, React Testing Library, Playwright
- **Package Manager**: `pnpm`

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.0.0
- pnpm >= 12.0.0

### Installation

```bash
# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env.local
```

### Development & Build Commands

```bash
# Start local dev server (http://localhost:3000)
pnpm dev

# Typecheck TypeScript files
pnpm typecheck

# Run linter
pnpm lint

# Run unit tests
pnpm test

# Run e2e tests
pnpm test:e2e

# Build production bundle
pnpm build

# Optimize design assets from design-assets-source/
pnpm assets:optimize
```

## 📐 Project Structure

```
├── .agents/             # Agent rules and IDE instructions
├── .github/workflows/   # CI/CD Quality Gates
├── docs/                # Build guide & specifications (docs/BUILD_GUIDE.md)
├── e2e/                 # Playwright end-to-end tests
├── public/              # Static assets (brand, games, blog, home, icons)
├── scripts/             # Build scripts (asset optimizer, etc.)
└── src/
    ├── __tests__/       # Vitest unit test suite
    ├── app/             # Next.js App Router (layout, pages, globals.css)
    ├── content/         # Verbatim marketing copy, nav, footer, claims
    └── styles/          # Design tokens (tokens.css)
```

## 📋 Build Guide & Phases

Detailed specifications, rules, design tokens, and acceptance criteria are documented in [docs/BUILD_GUIDE.md](docs/BUILD_GUIDE.md).
