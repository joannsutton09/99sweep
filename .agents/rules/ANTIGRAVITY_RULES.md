# Rules for AntiGravity (99sweepstakes.com)

These rules apply to every phase of development:

1. **Figma is the source of truth.** Reproduce the design pixel-accurately at the 1440px desktop canvas: exact hex values, font family/size/weight/line-height, spacing, radii, borders, shadows, gradients, copy. Use the tokens in Section 5 of docs/BUILD_GUIDE.md – do not eyeball or "improve" them.
2. **Ask before deviating.** If the design is ambiguous, contradicts itself (see Section 16), is missing (mobile, hover, error, loading, empty states) or you believe something is a mistake, STOP and ask the PM (via Noman) instead of silently choosing. If you must proceed, pick the most conservative option, mark it `// TODO(PM): ...` and list it in your phase report.
3. **Never invent features.** Build only what Section 8 shows plus the explicitly listed supporting work. Anything marked [ASSUMPTION] is built only after confirmation, or as a clearly labelled stub.
4. **Copy is verbatim but isolated.** Use the exact Figma text, but keep marketing/legal-sensitive copy in `src/content/*.ts` (never hard-coded in JSX) so it can be changed after legal review. Do not "fix" claims yourself; flag them.
5. **No fake money or fake data in production paths.** Seed/mock data is allowed only behind a clearly named mock/seed module. Do not implement real payments, wallet balances, redemptions, KYC or game launching until the PM says so (Phase 9 is gated on owner + legal sign-off).
6. **Commit per phase (and per logical unit within it) using Conventional Commits (`feat:`, `fix:`, `chore:`).** One branch per phase (`phase-N-name`), merged only after PM approval. Never force-push or rewrite shared history; never commit secrets (.env* stay git-ignored; keep .env.example current).
7. **Quality gate before reporting:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` must all pass; pages must be visually compared against the Figma screenshot (use the browser agent / screenshots at 1440px) and discrepancies listed.
8. **Report back after each phase in this exact format:**
   - (a) what was built (routes/components)
   - (b) screenshots of every page built next to the Figma frame
   - (c) deviations & TODO(PM) items
   - (d) questions
   - (e) commands to run it
   - (f) acceptance checklist ticked/unticked
   - (g) proposed next phase
     Then wait for PM approval.
9. **Accessibility and performance are not optional (Section 12):** semantic HTML, keyboard support, visible focus states, alt text, next/image, next/font, no layout shift.
10. **Security basics:** validate all input server-side (Zod), use Supabase Row Level Security, never expose service-role keys to the client, rate-limit auth and form endpoints, sanitize any rich text.
11. **Small, reviewable steps.** Prefer building shared components first, then pages that compose them. Do not refactor unrelated code. Keep files under ~300 lines where practical.
12. **Tell the truth.** If something is not finished, not tested or not working, say so in the report.
