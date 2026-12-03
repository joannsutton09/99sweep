99sweepstakes.com – AntiGravity Build Guide
Master brief for building the 99sweepstakes.com website from the Figma design
Version / date
	v1.0 – 2 Oct 2026
	Owner / human bridge
	Noman Asghar
	Prepared by
	Product Manager (AI) – from a full read of the Figma file
	Figma file
	99sweepstakes (fileKey uwY6q9jCv5dUQrY3bHzGoa), page "Final UI" (34:616), start frame 34:617
	Figma link
	https://www.figma.com/design/uwY6q9jCv5dUQrY3bHzGoa/99sweepstakes?node-id=34-617
	Companion files
	Asset export folder 99sweepstakes-assets/ (logo, 12 game covers, hero/blog imagery, 50+ SVG icons) and per-screen PNG screenshots, both handed over by Noman alongside this document
	Audience
	Google AntiGravity (agentic IDE) – read this whole document first, then execute phase by phase
	

How to use this document. Paste Section 1 (Rules for AntiGravity) and Section 15 "Phase 0 prompt" into AntiGravity first. Keep this document in the repo as docs/BUILD_GUIDE.md. For each later phase, paste that phase's prompt from Section 15. After every phase AntiGravity must report back (see Rules) so the PM can review before the next phase starts.
Legend. [DESIGN] = directly visible in the Figma file (authoritative). [ASSUMPTION] = inferred by the PM, not shown in the design – needs owner confirmation. [RECOMMENDATION] = PM suggestion that the owner may override. [LEGAL-REVIEW] = needs a qualified lawyer before launch. Nothing here is legal advice.
Contents
1.  Rules for AntiGravity
2.  Project overview & goals
3.  Target users and roles
4.  Tech stack recommendation
5.  Design system (tokens)
6.  Global layout & shared components
7.  Sitemap, routes & prototype flows
8.  Screen-by-screen specification (11 Figma frames)
9.  Component library list
10.  Data model & backend/API requirements
11.  Legal & compliance considerations
12.  SEO, analytics, performance & accessibility
13.  Responsive strategy
14.  Phased build plan with acceptance criteria
15.  Step-by-step prompts for AntiGravity
16.  Design inconsistencies & content issues found
17.  Open questions for the owner
18.  Appendix A – Figma node index, B – Game catalogue, C – Asset inventory
1. Rules for AntiGravity
These rules apply to every phase. Copy them into the project's agent rules / instructions file as well.
1.  Figma is the source of truth. Reproduce the design pixel-accurately at the 1440px desktop canvas: exact hex values, font family/size/weight/line-height, spacing, radii, borders, shadows, gradients, copy. Use the tokens in Section 5 – do not eyeball or "improve" them.
2.  Ask before deviating. If the design is ambiguous, contradicts itself (see Section 16), is missing (mobile, hover, error, loading, empty states) or you believe something is a mistake, STOP and ask the PM (via Noman) instead of silently choosing. If you must proceed, pick the most conservative option, mark it // TODO(PM): ... and list it in your phase report.
3.  Never invent features. Build only what Section 8 shows plus the explicitly listed supporting work. Anything marked [ASSUMPTION] is built only after confirmation, or as a clearly labelled stub.
4.  Copy is verbatim but isolated. Use the exact Figma text, but keep marketing/legal-sensitive copy in src/content/*.ts (never hard-coded in JSX) so it can be changed after legal review. Do not "fix" claims yourself; flag them.
5.  No fake money or fake data in production paths. Seed/mock data is allowed only behind a clearly named mock/seed module. Do not implement real payments, wallet balances, redemptions, KYC or game launching until the PM says so (Phase 9 is gated on owner + legal sign-off).
6.  Commit per phase (and per logical unit within it) using Conventional Commits (feat:, fix:, chore:). One branch per phase (phase-N-name), merged only after PM approval. Never force-push or rewrite shared history; never commit secrets (.env* stay git-ignored; keep .env.example current).
7.  Quality gate before reporting: pnpm lint, pnpm typecheck, pnpm test, pnpm build must all pass; pages must be visually compared against the Figma screenshot (use the browser agent / screenshots at 1440px) and discrepancies listed.
8.  Report back after each phase in this exact format: (a) what was built (routes/components), (b) screenshots of every page built next to the Figma frame, (c) deviations & TODO(PM) items, (d) questions, (e) commands to run it, (f) acceptance checklist ticked/unticked, (g) proposed next phase. Then wait for PM approval.
9.  Accessibility and performance are not optional (Section 12): semantic HTML, keyboard support, visible focus states, alt text, next/image, next/font, no layout shift.
10.  Security basics: validate all input server-side (Zod), use Supabase Row Level Security, never expose service-role keys to the client, rate-limit auth and form endpoints, sanitize any rich text.
11.  Small, reviewable steps. Prefer building shared components first, then pages that compose them. Do not refactor unrelated code. Keep files under ~300 lines where practical.
12.  Tell the truth. If something is not finished, not tested or not working, say so in the report.
2. Project overview & goals
2.1 What the design shows [DESIGN]
99sweepstakes.com is a dark-themed, gaming-style marketing and catalogue website for an online "sweepstakes casino" – a dual-virtual-currency product (Gold Coins and Sweeps Coins) offering 60+ casino-style games (slots, table games, jackpot titles) under a "promotional sweepstakes model", with the claim that Sweeps Coins can be redeemed for cash prizes via Cash App, crypto wallets or bank transfer. The file contains 11 desktop frames at 1440px width (10 distinct pages, plus one duplicate/older variant of All Games). There are no mobile or tablet frames, no component/variable library, and no hover/error/empty states.
Pages designed: Home, All Games (catalogue with filters, search, pagination), Game Detail (Juwa 2.0 as the template), Free Spin (daily spin wheel + promotions), Affiliates (referral programme with commission calculator), About Us (SEO text + FAQ), Blog (featured post + article grid), Log In, Sign Up.
Primary marketing promises visible in the copy: 60+ games, daily jackpot up to $18,500, "instant" crypto/Cash App payouts (under 60 seconds), "withdrawals within 24 hours", welcome bonus (500 Gold Coins + 5 Sweeps Coins), daily login spin, 5% lifetime affiliate commission, "Legal in 45+ States", "No Purchase Necessary", "provably fair RNG", 24/7 support, 50,000+ players.
2.2 Goals (derived from the design) [ASSUMPTION – confirm]
1.  Acquire visitors (SEO content, blog, affiliates) and convert them into registered accounts ("Join", "Start Playing Free", "Create Free Account" CTAs – 8+ placements).
2.  Showcase the game catalogue and funnel users to a game "Play Now" action.
3.  Retain users with a daily free spin and promotions.
4.  Recruit affiliates (dedicated page, home section, calculator).
5.  Build trust (RNG, legality, payouts, testimonials, responsible gaming badge).
2.3 What the design does NOT show (do not build without confirmation)
Account dashboard/profile, wallet or coin balance UI, coin purchase, redemption/withdrawal flow, KYC/identity verification, the actual game play screen/launcher, forgot-password and email-verification screens, affiliate dashboard/application form, blog article page, contact/support page, player reviews page, any legal page (Privacy, Terms, Responsible Play, Game Fairness, RNG Certification, Sweepstakes Rules), cookie banner, age gate, 404/error pages, state-restriction ("not available in your state") page, mobile layouts, hover/focus/disabled/loading/error states.
3. Target users and roles
Role
	Basis
	What they do (per design)
	Visitor / guest
	[DESIGN] nav shows Sign In / Join
	Browse Home, All Games, Game Detail, Free Spin info, Affiliates, About, Blog; read FAQ; cannot claim anything without an account
	Registered player
	[DESIGN] sign-up/login, "Add to Favorites", daily spin, "Play Now"
	Create account, log in, favourite games, claim daily free spin and bonuses, play games, redeem Sweeps Coins [ASSUMPTION: flows not designed]
	Affiliate / partner
	[DESIGN] Affiliates page, "Apply Now to Earn", "Real-Time Dashboard"
	Apply, get a tracked invite link/code, see referrals and earnings, withdraw commissions [ASSUMPTION: dashboard and application not designed]
	Admin / content editor
	[ASSUMPTION] needed to manage games, blog, promotions, FAQ
	Manage catalogue, posts, promos; review affiliates; view users (not designed)
	

Audience [ASSUMPTION]: adult (18+/21+ – to be confirmed) US-based players interested in casino-style games; streamers/community owners for the affiliate programme.
4. Tech stack recommendation [RECOMMENDATION]
Layer
	Choice
	Why
	Framework
	Next.js (App Router) + TypeScript (current stable)
	SEO-critical content site (SSR/SSG, metadata API, sitemap), file-based routing matches the sitemap, strong ecosystem for AntiGravity to work with
	Styling
	Tailwind CSS with design tokens in CSS variables / @theme
	The Figma export is Tailwind-style (utility values map 1:1); tokens centralised in one file
	UI primitives
	Radix UI (via shadcn/ui pattern, restyled to tokens)
	Accessible Accordion, Dialog, Tabs, Checkbox, Slider, Toggle; restyle fully to match Figma
	Fonts
	next/font/google: Outfit (400–900) and Inter (400–800); Font Awesome 6 Brands (or inline SVG) for Google/Apple/Facebook glyphs
	Exactly the families used in Figma
	Forms/validation
	React Hook Form + Zod
	Shared client/server schemas for sign-up/login/affiliate forms
	Backend, DB, auth
	Supabase (Postgres + Auth + Row Level Security)
	Design implies email+password and Google/Apple/Facebook sign-in, users with DOB, favourites, games, posts. Managed Postgres with RLS gives secure defaults quickly. Alternative: Postgres + Auth.js/Clerk if the owner prefers
	Content (blog, FAQ, rules)
	Start with MDX files in repo (typed front-matter) or Supabase tables; decide in Phase 4
	Blog has 6 posts + a featured post; no CMS shown. Headless CMS only if the owner wants non-developer editing
	Animation
	CSS + Framer Motion (spin wheel, accordion, card hover)
	Wheel is a static SVG in Figma; behaviour must be built
	Hosting
	Vercel (or any Node host) + Supabase cloud
	Edge middleware for geo/age gating, image optimisation
	Analytics
	Privacy-friendly (Plausible/PostHog) or GA4 – loaded only after cookie consent
	Compliance (Section 11)
	Quality
	ESLint, Prettier, Vitest + React Testing Library, Playwright (visual + e2e), Lighthouse CI, axe
	Gates in Rules #7
	Package manager
	pnpm
	Fast, deterministic
	Error monitoring
	Sentry (optional)
	Production visibility
	

Project structure suggestion: src/app (routes), src/components/{ui,layout,home,games,...}, src/content, src/lib, src/styles/tokens.css, public/brand, public/games, supabase/migrations, docs/.
Important scope note. The marketing site, catalogue, content pages and authentication (Phases 0–8) are low risk to build. Anything that moves value (coin balances, purchases, redemptions, payouts, affiliate commission payouts) is Phase 9 and gated on legal review, payment-provider decisions and licensing of the games.
5. Design system (tokens) [DESIGN]
Extracted from the Figma design context of all frames. The file has no Figma variables/styles (the variable list is empty), so every value below is hard-coded in the design; this section normalises them into tokens. Create them once in src/styles/tokens.css / Tailwind theme and use only tokens in components.
5.1 Colour
Token
	Value
	Usage
	--bg-base
	#0A0A0F
	Page background (all pages)
	--bg-input
	#10101A
	Search box, calculator input display
	--bg-card-solid
	#12121E
	SEO highlight cards, "How to play" step cards (About/Home)
	--surface
	rgba(20,20,32,0.70)
	Glass surface: navbar, cards, FAQ rows, footer, filter bars, stat ticker
	--surface-input
	rgba(20,20,32,0.40)
	Auth form inputs
	--surface-chip
	rgba(30,30,48,0.80)
	FAQ expand (+) button background
	--border
	rgba(255,255,255,0.08)
	Default 1px border on every card/pill
	--border-strong
	rgba(255,255,255,0.15)
	Hero/spotlight cards, auth card, search box, ghost buttons, "Play Now" card button, highlighted testimonial
	--primary
	#7C3AED
	Primary purple: Join button, active filter/pagination, eyebrow text, links, step numbers (35% opacity), footer column headings
	--accent
	#F59E0B
	Amber/orange: gradient end, jackpot badge, "Forgot Password?", Featured tags, stars, responsible-gaming badge, ticker dot
	--success
	#10B981
	Green: live dot, NEW badge, affiliate section accent (buttons, icons, checks), password strength, "LIMITED EVENT"
	--danger
	#EF4444
	HOT / HOT SPOTLIGHT badges
	--text-strong
	#FFFFFF
	Titles, card titles, button text
	--text-heading
	#F1F5F9
	Section H2s, labels, Sign In link, FAQ questions
	--text-body
	#94A3B8
	Body copy, nav links, descriptions, footer links
	--text-muted
	#64748B
	Fine print, copyright, "or continue with"
	--text-hero-tag
	#BFDBFE
	Text in the "50,000+ players online" tag
	--gradient-brand
	linear-gradient(90deg, #7C3AED 0%, #F59E0B 100%)
	Primary CTA buttons, H1 highlight text (background-clip:text), CTA banner, submit buttons, Read More
	

Tint recipes (background / border) used for pills & badges:
Tint
	Background
	Border
	Text
	Purple
	rgba(124,58,237,0.08) (badge variant 0.12)
	rgba(124,58,237,0.20) (badge 0.30)
	#F1F5F9 (eyebrow) or #7C3AED (badge)
	Amber
	rgba(245,158,11,0.08) (jackpot badge 0.10, promo 0.12)
	rgba(245,158,11,0.20) (promo 0.30)
	#F59E0B
	Green
	rgba(16,185,129,0.08) (promo 0.12, result box 0.10)
	rgba(16,185,129,0.20) (0.25 icon rings, 0.30 promo/result)
	#10B981
	Active nav item
	rgba(124,58,237,0.13)
	none
	#FFFFFF, Inter Bold
	

Page background effects on Home (frame 34:617): two soft radial glows on top of #0A0A0F – purple rgba(124,58,237,0.10) centred near x=288,y≈1119 (r≈560) and amber rgba(245,158,11,0.07) near x=1224,y≈4848 (r≈410), fading to transparent. Auth pages: 600px (login) or two 500px (signup: purple left, gold right) blurred "glow-spotlight" ellipses behind the card (exported as SVG: login__glow-spotlight.svg, signup__glow-purple.svg, signup__glow-gold.svg).
5.2 Typography
Two families: Outfit for headings/numbers/badges, Inter for UI and body. (Auth social glyphs use Font Awesome 6 Brands.)
Style token
	Family / weight
	Size / line-height
	Used for
	display-hero
	Outfit 900
	56 / 64
	Home H1 ("Your Next" white #F1F5F9; "Big Win Starts Here" gradient text)
	h1-page
	Outfit 900
	56 / normal (Game detail & Blog: 48)
	"Explore All Games", "Daily Free Spins", "Earn While You Play", game title, "Latest News & Guides"
	h2-section
	Outfit 900
	40 / normal (Referral 44, CTA banner 48, SEO 36 / 1.7, sub-sections 32, game "About" 28)
	Section titles
	h3-card
	Outfit 800 (spotlight title Outfit 900 / 32)
	22, 20, 18, 16
	Promo/step/feature card titles 20-22; catalogue card 18; blog card title 20; mini cards 16; testimonial name 14
	stat-value
	Outfit 900
	22 (calculator result 40, input 32)
	Ticker values, jackpot, calculator
	eyebrow
	Outfit 700
	11, uppercase (SEO label: letter-spacing 3px, line-height 1.7)
	Pill labels above headings
	badge
	Outfit 800–900 / Inter 700
	9–10, uppercase
	Card badges (HOT/NEW/FEATURED/POPULAR 9px Outfit 900), promo badges 10px Inter 700
	body-lg
	Inter 400
	16 / 26
	Hero & page intros (max-width 500–720)
	body
	Inter 400
	15 / 26 (SEO 15 / 1.8), 14 / 22, 13, 12
	Descriptions, card text, footer links (13), fine print (12 / 20)
	ui-nav
	Inter 500 (active 700)
	14
	Nav items
	ui-button
	Inter 800 (primary), 700, 600
	16 (hero/CTA), 15, 14, 13
	Buttons
	label
	Inter 600
	14 (13 / 12 / 11 small)
	Form labels, FAQ question 15 / 600
	logo-wordmark
	Outfit 900
	20 (footer 18)
	"99sweepstakes" next to logo
	

5.3 Spacing, layout, radii
Item
	Value
	Canvas
	1440px wide desktop frames
	Content container
	1140px wide, centred (x=150); sections add 24px inner padding → 1092px content width
	Section vertical rhythm
	section-spacer of 80px between sections (20px between the two SEO blocks; 43/120px under nav on inner pages / home)
	Section header
	eyebrow pill → H2 → sub (gap 12px), bottom gap 48px to content
	Card padding
	32px (feature/step/promo/testimonial), 28–24px (solid step/highlight cards), 20px (home game card), 14px (catalogue card), 12px (mini cards)
	Grid gaps
	24px (3-col features/steps/testimonials/blog), 20px (4-col game grids, steps row), 16px (metric cards, FAQ grid), 12px (FAQ list)
	Radii
	pill 999px (buttons, nav, tags, inputs search); r32 (CTA banner, auth card, game hero, blog featured); r24 (cards, FAQ rows); r20 (catalogue cards, similar cards); r16 (solid cards, fine print, social buttons, affiliate FAQ); r14 (auth submit); r12 (inputs, thumbnails, calculator boxes); r10/r8 (logo); r6 (checkbox); r2 (strength bars)
	Component sizes
	Navbar 76px tall, pill; input height 48; social buttons 56×56; icon circles 56; FAQ expand button 28; logo 40 (nav) / 36 (footer) / 48 (auth)
	

5.4 Effects
Token
	Value
	Glass blur
	backdrop-filter: blur(8px) navbar; blur(12px) auth card
	Shadow – CTA glow
	drop-shadow(0 8px 12px rgba(124,58,237,.25)) on purple/gradient buttons (play button on detail: 0 8px 8px)
	Shadow – green glow
	0 6px 8px rgba(16,185,129,.20) (affiliate button on Home), 0 8px 12px (Apply Now)
	Shadow – hero card
	0 24px 48px rgba(0,0,0,.5) (hero centre card, auth card)
	Shadow – side cards
	-8px 16px 24px rgba(0,0,0,.37) (left, rotated −8°), 8px 16px 24px rgba(0,0,0,.37) (right, rotated +6°)
	Shadow – CTA banner
	0 16px 40px rgba(124,58,237,.15)
	Opacity
	Step numbers (01–04) purple at 35% opacity
	

5.5 Breakpoints
None are defined in the design (desktop only). See Section 13 for the proposed responsive strategy [RECOMMENDATION].
5.6 Icons & imagery
* Icons: Lucide-style 1.5–2px line SVGs exported to 99sweepstakes-assets/icons/ (star filled/empty, arrow-right, arrow-left, search, plus, check, check-circle, eye, heart, quote, text-quote, shield, gift, zap/flashlight, percent, infinity, headset, chart-line, folder, a-arrow-up, arrow-down-up, pulse dot). Social: Google/Apple/Facebook glyphs from Font Awesome 6 Brands. Prefer lucide-react with the same names; use the exported SVGs when no exact Lucide match.
* Logo: logo-99sweepstakes-1080.png (1080×1080): neon-cyan "99" with circuit pattern, "SWEEPSTAKES" banner, navy/silver shield frame. Rendered at 36/40/48px with 8–10px radius, object-contain. [RECOMMENDATION] request a vector/transparent version for production.
* Imagery: 12 landscape game covers (1248×832, shown at 160px height, object-cover, 12px radius), Juwa detail art (1184×864 shown 480×360), hero cards, blog banner (1536×672) and 6 blog images (1344×768 shown 200px height). Files are large PNGs – convert to WebP/AVIF with responsive sizes. Avatars are an SVG placeholder (32px circle).
6. Global layout & shared components [DESIGN]
6.1 Navbar (present on all 11 frames; node ids e.g. 34:619, 38:2603, 39:2794)
* Floating glass pill, 1140×76, 24px from top, centred; --surface, 1px --border, blur 8, padding 12/24, justify-between. The container (nav-floating-container, 100px tall) overlays the page top. [ASSUMPTION] sticky on scroll – not specified.
* Left: logo 40px (r8) + wordmark "99sweepstakes" (Outfit 900 / 20). Click → Home.
* Centre links (gap 16): Home, All Games, Free Spin, About us, Affiliates – Inter 500/14 --text-body, padding 8/16, pill. Active page: bg rgba(124,58,237,.13), Inter 700, white. (On the Home frame no item is styled active – see Section 16.)
* Right: Sign In (text, Inter 600/14 #F1F5F9, padding 10/18) → Login; Join (bg #7C3AED, Inter 800/14 white, padding 10/24, pill) → Sign Up.
* Auth pages (login/signup) show only logo + Sign In + Join (no centre links).
* No Blog link in the navbar – Blog is reachable only from the footer.
6.2 Footer (all pages except auth; 34:1176, 85:1612, 85:1654, 85:1696, 85:1738, 85:1780, 85:1822)
* Container full width, --surface, 1px top border; inner 1140 wide, padding 60/24/40.
* Column 1 (280px): logo 36px + wordmark 18px; text "Your trusted premier community sweepstakes. Play premium titles, enjoy life-long tracking, and cash out instantly." (Inter 13/22 --text-body); amber pill badge with check icon "RESPONSIBLE GAMING" (Inter 700/10).
* Column 2 GAMES: Juwa 2.0, Milky Ways, Orion Stars, Vegas Sweeps, VBlink. Column 3 COMPANY: Free Spin, Affiliate, Blog, Player Reviews, Contact Support. Column 4 LEGAL: Privacy Policy, Terms of Service, Responsible Play, Game Fairness, RNG Certification. Headings Outfit 800/12 uppercase --primary; links Inter 13 --text-body; column width 140, gap 16.
* Bottom bar (top border, padding-top 24): "© 2026 99sweepstakes. All rights reserved. Play responsibly." (12px --text-muted) left; right links "Free Spin · Affiliate · Privacy · Terms" (12px --text-body, gap 16).
* Only "Blog" is wired in the prototype; all other links need real routes (many are new pages – Section 7).
6.3 Shared section patterns
* Section header: centred eyebrow pill → H2 → sub (see 5.3). Some headers pair with a right-aligned control (Home "Trending Games" + filter tabs).
* Glass card: --surface + --border + radius per 5.3.
* FAQ accordion: rows 88px tall collapsed (home/about) with question (Inter 600/15 #F1F5F9) and a 28px circular "+" button; expanded state not designed [ASSUMPTION: + rotates to ×/−, answer revealed].
* Final CTA banner (Home only): gradient card.
7. Sitemap, routes & prototype flows
7.1 Routes to implement
Route
	Figma frame
	Status
	/
	Home 34:617
	[DESIGN]
	/games
	All Games 34:1217 (canonical)
	[DESIGN]
	/games/[slug]
	Game Detail (Juwa 2.0) 34:1639 as template
	[DESIGN] (one game designed; template for all)
	/free-spin
	Free Spin 34:1863
	[DESIGN]
	/affiliates
	Affiliates 34:1976
	[DESIGN]
	/about
	About Us 85:18
	[DESIGN]
	/blog
	Blog 34:2148
	[DESIGN]
	/login
	Login 34:2345
	[DESIGN]
	/signup
	Sign Up 34:2398
	[DESIGN]
	/blog/[slug]
	–
	[ASSUMPTION] article page implied by "Read More" and cards; not designed
	/privacy, /terms, /responsible-play, /game-fairness, /rng-certification
	–
	Footer links; pages not designed → [LEGAL-REVIEW] placeholder pages
	/sweepstakes-rules
	–
	Referenced in Free Spin fine print ("comprehensive Sweepstakes Rules")
	/contact, /reviews
	–
	Footer "Contact Support", "Player Reviews"; not designed
	/forgot-password, /verify-email, /account, /affiliates/apply, /affiliates/dashboard
	–
	[ASSUMPTION] implied by flows; need design
	/not-available, /404, /500
	–
	[ASSUMPTION] geo-block + errors
	

7.2 Prototype flows (read from Figma reactions; start node 34:617, flow name "99sweepstakes")
All wired interactions are click → navigate:
From
	Element
	To
	Any page
	Logo group
	Home 34:617
	Any page except auth
	Nav: All Games / Free Spin / About us / Affiliates
	34:1217 / 34:1863 / 85:18 / 34:1976 (with the wiring errors below)
	Any page
	Sign In / Join
	Login 34:2345 / Sign Up 34:2398
	Any page except auth
	Footer "Blog"
	Blog 34:2148
	All Games 34:1217
	each of the 12 game cards
	Game Detail 34:1639 (same template for all)
	

Prototype wiring errors (do not copy; route as intended in 7.1): Home→"Free Spin" goes to Game Detail instead of 34:1863; Blog→"Free Spin" and Affiliates→"Free Spin" go to Affiliates; About→"Free Spin" goes to About; Home nav "Home" and Detail nav "All Games" have no link. Home "All Games" correctly goes to 34:1217.
Not wired (intent inferred) [ASSUMPTION]: "Start Playing Free", "Create Free Account", "Sign Up" → /signup; "How It Works" → scroll to "How to Play" section; "More Games" → /games; "Join the Affiliate Program" and "Apply Now to Earn" → affiliate application (needs design; interim: /signup with affiliate intent or a waitlist form); "Play Now" (cards, spotlight, detail) → game launch (not designed; interim: if logged out → /login or /signup, if logged in → "coming soon" modal until Phase 9); "Add to Favorites" → toggle (requires login); filter tabs/search/pagination → query-string driven; blog cards/"Read More" → /blog/[slug]; "Forgot Password?" → /forgot-password; social buttons → OAuth; FAQ rows → expand.
8. Screen-by-screen specification
Each screen lists: Figma frame, purpose, sections in order (with node ids), exact copy, components, interactions/navigation, states, responsive notes. Figma deep link pattern: https://www.figma.com/design/uwY6q9jCv5dUQrY3bHzGoa/99sweepstakes?node-id=<id with - instead of :>. Frame size for all: 1440 wide. All screens include the Navbar (6.1) and (except auth) the Footer (6.2); they are not repeated below.
8.1 Home – 34:617 "99sweepstakes-fresh-redesign" (1440×7459) → route /
Purpose: landing page: promise, social proof, catalogue teaser, education/SEO text, onboarding steps, trust, testimonials, affiliate teaser, FAQ, final CTA.
1.  Hero (34:638, 1140×640, two columns, gap 48)
* Tag 34:640: pulsing green dot + "50,000+ players online worldwide" (Inter 700/12, #BFDBFE, purple tint pill).
* H1 34:643: "Your Next" (#F1F5F9) / "Big Win Starts Here" (brand gradient text), Outfit 900 56/64.
* Sub 34:646: "The fastest-paying sweepstakes platform. 60+ premium games, instant crypto payouts, and daily jackpots up to $18,500." (16/26, max-width 500).
* CTAs 34:647: primary gradient pill "Start Playing Free" (padding 16/32, Inter 800/16, glow) → /signup; secondary outlined pill "How It Works" (border --border, Inter 600/16) → scroll to #how-to-play.
* Right visual 34:652 (522×640): centre card 340×440 (image 260h, badge "MEGA JACKPOT" amber, "$18,500.00" Outfit 900/22, caption "Ready to drop instantly on any game play."), left card 220×280 rotated −8° ("Orion Stars", 5 stars), right card 220×280 rotated +6° ("Vegas Sweeps", 5 stars). Cards: --surface, r24. Images: images/home/hero-*.png.
2.  Live stats ticker (34:700): one pill-shaped glass bar (1140, padding 16) with 4 modules, each coloured dot + value (Outfit 900/22) + label (Inter 600/11 uppercase --text-body): purple "$2M+ / Total Paid Out", green "50K+ / Active Players", orange "$18,500 / Daily Jackpot", white "60+ / Casino Games". Called "live" in layer name; [ASSUMPTION] values static for launch (real-time data would need backend and substantiation).
3.  Featured / Trending Games (34:723)
* Header 34:724: eyebrow "Hot Releases" (rendered uppercase), H2 "Trending Games", sub "Spotlight games currently delivering the highest payout multipliers."; right: segmented filter pill group 34:730 – All (active, solid purple) · Slots · Table · Jackpot · New (container --surface, padding 6, gap 8; items 8/16).
* Showcase 34:741 (two columns gap 24): Spotlight card 34:742 (r24, border strong; image 360h; content padding 32): badges "HOT SPOTLIGHT" (red #EF4444) and "RNG VERIFIED" (outlined); title "Juwa 2.0"; text "The premier sweepstakes legend. Experience wallet transfers, rapid fire play, and automated password reset support directly in-game."; 5 empty outline stars; "Play Now" purple button with glow. Mini cards ×3 (34:772/777/782; thumb 80×80 r12, padding 12, r24): "Milky Ways – Journey into absolute outer space with cosmic multipliers.", "Orion Stars – Become a glowing celestial star in instant crypto rewards.", "Vegas Sweeps – Vibrant high-stakes Las Vegas vibe straight to your wallet."
* Interaction [ASSUMPTION]: filter tabs filter the featured list (not specified what changes); default shows All.
4.  More Games to Explore (34:788): eyebrow "Infinite Thrills", H2 "More Games to Explore", sub "Browse our extended roster of high-RNG community favorite sweepstakes." Grid 4 columns, gap 20, cards 34:795… (362h, padding 20, r24): cover with floating badge (NEW green / FEATURED amber / HOT red / POPULAR amber), title (Outfit 800), "RTP: 98.4%" (all four show 98.4%), 4-of-5 amber stars, outlined "Play Now →". Games: Game Vault (NEW), Ultra Panda (FEATURED), VBlink (HOT), Golden Treasure (POPULAR). Below, centred solid purple button "More Games" (85:722) → /games.
5.  SEO – What are sweepstakes casinos (34:915, full-bleed section, py80, gap 40): label "UNDERSTANDING SWEEPSTAKES" (Outfit 700/11, --primary, letter-spacing 3px), H2 "What Are Sweepstakes Casinos?" (36), body paragraphs (15/1.8 centred, width 840) – full text in 8.6; then 3 highlight cards (34:919, #12121E, r16, padding 32/28): Legal in 45+ States – "Our sweepstakes model operates legally across the majority of US states with no gambling license required for players."; No Purchase Necessary – "Access free Sweeps Coins daily through mail-in entries, social media giveaways, and login bonuses — play without spending a dime."; Real Cash Redemption – "Convert your Sweeps Coins winnings into real cash prizes. Withdrawals processed within 24 hours via your preferred payment method." [LEGAL-REVIEW – claims]. Note: the Home frame's paragraph text is duplicated twice and has an editing artefact ("…Gold Coins and Sweeps Coins. we provide over 60…") – use the clean About-page version (8.6) instead.
6.  How to play (34:930): label "GETTING STARTED", H2 "How to Play & Win at 99sweepstakes", intro "Getting started takes less than 60 seconds. Our streamlined onboarding process means you can go from sign-up to your first spin in under a minute — with free coins waiting in your account."; 4 step cards (34:934, solid, r16): 01 Create Your Account – "Sign up with your email in seconds. Verify your identity for instant access to all games and withdrawals." · 02 Claim Free Coins – "Receive your welcome bonus of Gold Coins and Sweeps Coins immediately. Daily login bonuses keep your balance topped up." · 03 Play Premium Games – "Choose from 60+ sweepstakes titles including Juwa 2.0, Milky Ways, Orion Stars, Game Vault, and more." · 04 Cash Out Instantly – "Redeem Sweeps Coins for real cash. Withdrawals in under 60 seconds via Cash App, crypto, or bank transfer."; closing paragraph "Whether you're a seasoned player or completely new to sweepstakes gaming, 99sweepstakes offers the most rewarding experience available. Our platform features daily jackpots up to $18,500, a generous 5% lifetime referral commission program, and 24/7 customer support. Join over 50,000 active players who trust 99sweepstakes as their go-to sweepstakes casino in 2025." (year says 2025 while footer says © 2026 – flag).
7.  Why Players Trust Us (34:953): eyebrow "Our Edge", H2 "Why Players Trust Us", sub "What elevates 99sweepstakes to the gold standard of online entertainment." 3 feature cards (34:959, r24, padding 32, icon + title + text): Instant Payouts – "Cash out in under 60 seconds directly via crypto or your favorite Cash App. Zero waiting." · Provably Fair – "Our transparent RNG algorithms are independently audited. Absolute trust, guaranteed." · VIP Rewards – "Earn massive loyalty points on every game play, unlocking high tier multipliers and free spins." [LEGAL-REVIEW – claims]
8.  Testimonials (34:982): eyebrow "Testimonials", H2 "What Winners Say", sub "Real reviews from verified players who regularly win and cash out." 3 cards (34:989/1015/1041; middle one has stronger border): 5 amber stars, quote icon, text, avatar + name + role: "Finally a platform that actually pays out. I've won over $1,200 this month alone. Automated withdrawal makes it incredibly seamless!" – Marcus T., Player since 2023 · "The support team helped me set up my Cash App in minutes. Super friendly and fast responses. Highly recommend to everyone." – Jessica L., Verified Winner · "Been playing for 3 months and never had an issue. The slots are fair and the graphics are top-notch. Unparalleled game selection." – David P., Pro Member. [LEGAL-REVIEW – testimonials must be genuine & substantiated]
9.  Referral / affiliate teaser (34:1068, two columns): left – green tag "VIP Partners", H2 "Earn 5% Commission on Every Referral" (Outfit 900/44), text "Join our affiliate program and earn unlimited commissions. No upper caps, instant payouts, lifetime tracking. Share your link — get paid forever.", 3 green-check bullets ("Instant commission payouts directly to your wallet", "Lifetime referral tracking cookie support", "No maximum caps or limit on earnings potential"), green button "Join the Affiliate Program" → /affiliates. Right – 2×2 metric cards (34:1095, 140h, r24): "5% / Commission Rate", "Instant / Payout Speed", "Unlimited / Earning Potential", "24/7 / Support Available" (each with small coloured icon: percent, trophy/zap, infinity, headset).
10.  FAQ (34:1125): eyebrow "Help Desk", H2 "Frequently Asked Questions", sub "Got questions? We've got answers." Accordion rows (collapsed, 88px): How do I create an account? · What payment methods do you accept? · How long do withdrawals take? · What games are available? · Is my money safe? · How does the referral program work? Answers are not provided in the design – owner must supply (see Open Questions); build accordion with a content file and FAQPage JSON-LD.
11.  CTA banner (34:1169): gradient card r32, shadow, padding 80/40, centred: H2 "Ready to Play?" (48), "Join 50,000+ active players winning daily jackpots. No downloads required.", white pill button "Create Free Account" (text #0A0A0F, Inter 800/15, padding 18/40) → /signup.
12.  Footer (34:1176).
States: hover/focus/active not designed → apply the interaction rules in Section 9.3. Responsive: see Section 13.
8.2 All Games – 34:1217 (1440×2521) → /games  (canonical)
Purpose: browse full catalogue. (A second frame also named "all-games-page", `85:275`, 1440×1837, is an older/shorter variant: same header, controls and a 4-card grid + "More Games" button + SEO text. Treat `34:1217` as canonical and ask the owner to delete the other.)
* Hero (34:1239/34:1240, 244h): eyebrow "Premium Catalogue", H1 "Explore All Games" (56), sub "60+ premium sweepstakes titles — slots, table games, jackpots, and more."
* Controls bar (34:1245, glass, r24, padding 24): filter pills 34:1246 – All (active) · Slots · Table Games · Jackpots · New · Popular; search input 34:1259 (280×36, pill, --bg-input, strong border, search icon, placeholder "Search game titles...").
* Grid (34:1264): 4 columns × 3 rows = 12 cards, gap 20. Card (34:1266…, r20, padding 14): cover 160h r12 with optional corner badge (HOT red / NEW green); row 1 title (Outfit 800/18, ellipsis) + genre pill (Inter 10, outline); row 2 "RTP: xx.x%" (Inter 12) + 5 stars (4 filled); outlined full-width "Play Now →" button (Inter 700/13, border strong). Whole card is a link → /games/[slug]. Data for the 12 cards: Appendix B.
* Pagination (34:1579): ‹ 1 2 3 … 8 › (active page solid purple; others glass; 32–44px pills). Implies 8 pages ≈ 60+ games at 8–12/page [ASSUMPTION: page size 12; total 8 pages shown but only 12 games designed].
* SEO text (85:1535) – same "What Are Sweepstakes Casinos?" paragraph as Home (plain text block, no heading in this frame).
* Behaviour [ASSUMPTION]: filters, search (debounced, case-insensitive on title) and page are reflected in the URL (/games?category=slots&q=juwa&page=2); empty state "No games match your search." must be designed/approved.
* Naming mismatch: Home filter uses "Table"/"Jackpot"; catalogue uses "Table Games"/"Jackpots" – use catalogue naming in data (slots, table, jackpot) with display labels per screen.
8.3 Game Detail – 34:1639 "game-detail-juwa" (1440×2545) → /games/[slug] (Juwa 2.0 is the sample)
* Breadcrumb (89:8, 56h): Home / All Games / Juwa 2.0 (13px; current item white).
* Hero card (34:1662, r32, padding 60, gap 48): artwork 480×360 r24 (gamedetail__imgGameCoverArt); content: tags "SLOTS" (purple) and "FEATURED RELEASE" (amber); H1 "Juwa 2.0" (Outfit 900/48); rating (stars) + "RTP: 96.5%"; description "The premier sweepstakes legend. Take your spins underwater to explore rapid-fire gameplay, wallet transfer support, and automatic secure resets."; buttons: Play Now (purple, padding 16/36, glow) and ghost Add to Favorites (heart icon, border strong, padding 16/24).
* Two-column body (34:1695, left 740 / right 360, gap 40):
* About This Game (Outfit 900/28) – three paragraphs (Inter 15/26): (1) "Juwa 2.0 brings back the ultimate arcade-style sweepstakes game with completely overhauled mechanics and crisp modern graphics. Featuring optimized under-the-sea aesthetics, players will spin alongside animated marine life looking for hidden oyster multipliers and massive treasure chests. The game introduces a revamped bonus system that rewards consistent play with escalating multiplier tiers, making every session more rewarding than the last. Whether you're a casual player or a high-stakes enthusiast, Juwa 2.0 adapts to your style with adjustable bet levels ranging from 0.10 to 100.00 Sweeps Coins per spin." (2) "With integrated wallet transfers, Juwa 2.0 makes game currency flow instantly between players and platform balances, leaving absolutely zero lag time during high jackpot volatility hours. The game engine runs on provably fair RNG technology certified by independent auditors, ensuring every spin outcome is completely transparent and verifiable. Players can track their complete spin history, review payout percentages in real time, and access detailed session analytics directly from the game interface." (3) "Juwa 2.0 supports multiple platforms including desktop browsers, Android, and iOS, with seamless cross-device synchronization so you never lose your progress. The underwater-themed soundtrack and ambient ocean effects create an immersive gaming atmosphere that sets Juwa apart from standard sweepstakes titles. New players receive a welcome bonus of 5 free Sweeps Coins and 500 Gold Coins upon their first deposit, giving everyone a head start on exploring the deep-sea treasure experience." (para 3 says "first deposit" – conflicts with "No Purchase Necessary"; flag.)
* Game Features (purple check-circle bullets, title Inter 700/15 + text): Free Spins Bonus – "Unlock up to 25 free spins by landing 3 or more Scatter shells anywhere on the screen. During free spins, all wild multipliers are doubled, and re-triggers can extend your bonus round up to a maximum of 100 free spins. The free spin feature activates at any bet level, giving all players equal access to bonus rounds." · Multiplier Wilds – "Wild starfish symbols can multiply your active payline rewards up to 10x. Stacked wilds appear on reels 2, 3, and 4 during both base game and bonus rounds. When multiple wilds land on the same payline, their multipliers combine for potentially massive payouts that can reach up to 500x your original stake." · Progressive Jackpot – "A community pool jackpot that has historically paid up to $18,500.00 instantly. The progressive jackpot grows with every spin placed across all Juwa 2.0 players on the platform. Jackpot seeds reset at $1,000.00 after each hit, and the current jackpot amount is displayed in real time at the top of the game screen." · Auto-Play Mode – "Sit back and let the oceanic rhythm spin for you automatically with custom caps. Set your preferred bet amount, number of auto-spins (up to 500), and optional stop conditions like loss limits or single win thresholds. Auto-play pauses automatically when a bonus round triggers so you never miss the action."
* Technical Specifications table (6 rows, bottom borders --border, padding 16): Provider – Juwa Play Games · RTP – 96.5% · Volatility – Medium-High · Max Win Ratio – 15,000x stake · Min Bet Equivalent – 0.10 Sweeps Coins · Max Bet Equivalent – 100.00 Sweeps Coins.
* Similar Games sidebar (34:1753, 360w): 4 cards (Milky Ways, Orion Stars, Vegas Sweeps, Golden Treasure): 80px thumb r12, title, stars, "Play Now →" (purple text link).
* Data implication: every field above is per-game content (title, genre, badges, rating, RTP, description paragraphs, features list, specs rows, cover art, similar games). RTP differs between catalogue (98.4%) and detail (96.5%) for Juwa 2.0 – owner must confirm.
* Interactions: Play Now (see 7.2), Add to Favorites toggles heart (outline→filled; requires login) [ASSUMPTION], similar cards link to their detail pages.
8.4 Free Spin – 34:1863 (1440×2363) → /free-spin
* Hero (34:1886): amber eyebrow "DAILY WIN OPPORTUNITY"; H1 "Daily Free Spins"; sub "Spin the wheel every day for a guaranteed chance to win Gold Coins, Sweeps Coins, and exclusive multipliers. Keep your streaks alive for mega prize tiers." (16/26, max 720).
* Wheel (34:1891, 500×500 centred): static SVG artwork (freespin__wheel.svg: dark disc with purple glow ring and neon segments). No spin button, segments, prize list, streak counter or result state are designed – needs owner input; recommended implementation: SVG/Canvas wheel with a "Spin" button, ease-out rotation, server-determined result [ASSUMPTION], disabled "Come back in HH:MM:SS" state after use, login required.
* How It Works (34:1895, H2 32): 3 step cards (r24, padding 32; number 48px purple 35%): 01 Log In Daily – "Access your dashboard every 24 hours to automatically unlock your daily free promotional spin." · 02 Spin the Wheel – "Tap play and watch the neon sweepstakes segment wheel align to lock in your reward." · 03 Claim Your Prize – "Instant token credits of Sweeps Coins or premium bonus play automatically top up your balance."
* Current Promotions (34:1911): 3 cards with badge + title (Outfit 800/22) + text: NEW PLAYERS (purple) Welcome Bonus – "500 Free Gold Coins + 5 Sweeps Coins on complete account registration." · DAILY RECURRING (amber) Daily Login Reward – "Claim free spins and bonus coins every 24 hours just by showing up." · LIMITED EVENT (green) Weekend Special – "Unlock 2x Sweeps Coins multipliers on all slots played between Friday & Sunday."
* Terms box (34:1930, r16, border): heading "PROMOTIONAL SWEEPSTAKES TERMS & CONDITIONS" (Outfit 700/14 uppercase --text-body) + fine print (Inter 12/20 --text-muted): "* NO PURCHASE NECESSARY TO ENTER OR WIN. A PURCHASE WILL NOT INCREASE YOUR CHANCES OF WINNING. Daily free spins are available to verified account holders aged 18 or older. Void where prohibited by local jurisdictions. Sweeps Coins won through promotion mechanisms are subject to 1x play-through prior to eligible real prize redemption. Prize redemptions are subject to minimum point requirements and standard verification checks. Please read the comprehensive Sweepstakes Rules for details on alternate free routes of entry." [LEGAL-REVIEW] – "Sweepstakes Rules" must link to /sweepstakes-rules.
* No CTA button on the page (no "Sign up to spin") – flag as open question.
8.5 Affiliates – 34:1976 (1440×3319) → /affiliates
* Hero (34:1999, 420h): green eyebrow "VIP PARTNER PROGRAM"; H1 "Earn While You Play"; text "Join the 99sweepstakes Affiliate Program. Invite your friends, community, or followers and earn an industry-leading 5% lifetime commission on all platform activity."; green button "Apply Now to Earn" (#10B981, glow, padding 16/36).
* How It Works (34:2008): 01 Sign Up – "Create your dedicated affiliate account in under two minutes with automated link tracking." · 02 Share Your Link – "Promote your invite code on social networks, stream overlays, blogs, or directly to friends." · 03 Earn Commission – "Claim 5% lifetime reward commission on all referred players' promotional platform plays."
* Program Benefits (34:2024): 3×2 grid (34:2026), cards r24 padding 32 with 56px circular green-ringed icon: Lifetime Commissions (infinity) "Keep receiving payout commissions on referred players forever as long as they play." · Real-Time Dashboard (chart-line) "Monitor views, registrations, active multipliers, and earnings in split second live updates." · Instant Payouts (zap) "Withdraw your commissions anytime directly to Cash App, crypto, or local bank transfers." · Marketing Materials (folder) "Get high conversion overlays, banners, and ready-to-publish social assets on demand." · Dedicated Support (headset) "Enjoy direct personal messaging support with your dedicated growth account manager." · No Earning Cap (a-arrow-up) "Refer unlimited players. Scale your payout commission potential with zero upper ceilings."
* Calculator + testimonial split (34:2064, two 550px cards, gap 40): Calculator card 34:2065 – title "Commission Calculator", sub "Estimate your passive monthly income based on target referrals."; input display (--bg-input, r12): label "IF YOU REFER:" + value "100 Active Players" (Outfit 900/32) + up/down arrows control; result box (green tint, r12): "ESTIMATED MONTHLY COMMISSION:" + "$1,250.00 / month" (Outfit 900/40, green) + "* Assumes average play volume. Earnings are completely uncapped." Formula not given: $1,250 / 100 players = $12.50 per player per month (the copy says 5% commission) → owner must provide the assumed average monthly play volume per player. [LEGAL-REVIEW – earnings claims]. Implement as a slider/stepper with the formula in src/content constants. Testimonial card 34:2079: quote icon, "Switching my stream overlays to promote 99sweepstakes was the best decision I made this year. The 5% commission tracks perfectly in real-time, and my community loves the instant crypto payouts. I'm averaging over $4k in commissions every single month!" – Dustin "VegasSpins" V., "Verified Top Partner (2,400+ Referrals)".
* Affiliate Program FAQ (34:2090, H2 32): 2-column grid of 4 expandable rows (r16, padding 24): How are my referrals tracked? · Is there a minimum payout threshold? (answer present: "Commissions are ready to withdraw once you accumulate an equivalent of 20 Sweeps Coins. Processing takes under 24 hours to direct cash transfer apps or crypto wallets.") · Can I refer players outside the United States? · Are there marketing guidelines I must follow? (other three answers missing). The Figma layer tree contains duplicated/stacked FAQ layers – ignore the extra layers.
8.6 About Us – 85:18 (1440×2180) → /about
Contains only content already on Home: the SEO section (85:194) and the FAQ (85:209). Clean SEO copy (use this version everywhere):
UNDERSTANDING SWEEPSTAKES – What Are Sweepstakes Casinos? – "Sweepstakes casinos offer a legal and exciting way to play your favorite casino-style games online across the United States. Unlike traditional online casinos, sweepstakes platforms operate under a promotional sweepstakes model — meaning you can play slots, table games, and jackpot titles using virtual currencies like Gold Coins and Sweeps Coins." / "At 99sweepstakes, we provide over 60 premium sweepstakes games from top-tier providers. Our platform is built on provably fair RNG technology, ensuring every spin, every hand, and every outcome is completely transparent and verifiable. Players can redeem Sweeps Coins for real cash prizes through secure payment methods including Cash App, crypto wallets, and direct bank transfers."
followed by the three highlight cards (Legal in 45+ States / No Purchase Necessary / Real Cash Redemption) and the 6-question FAQ (same as Home). There is no company information (who runs it, address, contact, team) – open question; the page is thin for an "About us" and for trust/compliance (operator identity is normally required on sweepstakes sites).
8.7 Blog – 34:2148 (1440×2368) → /blog
* Hero (34:2169, 240h): eyebrow "99SWEEPSTAKES BLOG", H1 "Latest News & Guides" (Outfit 900/48), sub "Tips, strategies, and platform updates from the 99sweepstakes team."
* Featured post banner (34:2174, 1140×420, r32): full-bleed image (blog/featured-banner-1536x672.png) with dark overlay; amber badge "FEATURED ARTICLE"; title "The Complete Guide to Sweepstakes Casinos in 2025" (Outfit 900/36); meta "By 99sweepstakes Team • Sep 5, 2025 • 10 Min Read" (read time amber); gradient "Read More" pill (padding 12/24).
* Article grid (34:2189, 3 columns × 2 rows, cards 360w, r24): image 200h; category badge (purple tint); title (Outfit 800/20); excerpt; footer: avatar 32 + author + date, read time right. Posts: STRATEGY "Top 5 Strategies for Maximizing Your Sweeps Coins" – "Learn how professional players manage their balances, utilize promotions, and maximize their coin potential." – Marcus T., Sep 4, 2025, 5 Min Read · NEW RELEASE "New Game Alert: Fire Kirin Now Live" – "Experience the adrenaline of our newest fish game release, packed with high multipliers and intense action." – Jessica L., Sep 2, 2025, 3 Min Read · GUIDE "How Cash App Withdrawals Work" – "Our step-by-step guide to setting up and executing under 60-second cashouts directly to your Cash App account." – 99sweepstakes Team, Aug 29, 2025, 4 Min Read · EDUCATION "Understanding RTP: What Every Player Should Know" – "Demystifying Return to Player percentages and how audited RNG guarantees transparency across all games." – David P., Aug 25, 2025, 6 Min Read · AFFILIATE "Referral Program Tips: How Top Affiliates Earn $5K/Month" – "Discover the exact promotion systems, social media techniques, and copy blueprints used by our leading affiliates." – 99sweepstakes Team, Aug 20, 2025, 8 Min Read · EVENT "Weekend Promotions: Double Sweeps Coins Event" – "Unveiling our biggest promotional event of the month. Double your login bonuses and spin to win big this weekend." – Marcus T., Aug 15, 2025, 2 Min Read.
* Pagination (34:2294): 1 (active) · 2 · 3 · Next. Note authors share names with the testimonial "players" (Marcus T., Jessica L., David P.) – flag.
* Article detail page not designed.
8.8 Log In – 34:2345 (1440×907) → /login
* Navbar reduced (logo, Sign In, Join). Centered auth card (34:2359, 480 wide, padding 40, r32, glass blur 12, border strong, shadow 0 24 48 rgba(0,0,0,.5)), over a 600px purple glow.
* Header: logo 48px; H1 "Welcome Back" (Outfit 900/28); sub "Sign in to continue playing".
* Form (34:2365, gap 20): Email Address (placeholder "name@example.com") · Password (placeholder "••••••••", eye toggle icon, right-aligned amber link "Forgot Password?"). Inputs 48h, r12, --surface-input, 1px --border, padding 16.
* Submit (34:2379): full-width gradient button "Sign In" (Inter 800/16, r14, padding 14, glow).
* Divider "or continue with" (Inter 600/12 uppercase --text-muted between hairlines) → 3 social buttons 56×56 r16 (Google, Apple, Facebook glyphs).
* Footer: "Don't have an account?" + bold purple "Sign Up" → /signup.
* States not designed: focus, error messages (invalid credentials), loading, disabled, password visibility on, rate-limited.
8.9 Sign Up – 34:2398 (1440×1231) → /signup
* Card 520 wide (34:2413), glows purple (left) and gold (right). Header: logo 48; H1 "Create Your Account"; sub "Join 50,000+ players winning daily".
* Fields (34:2419, gap 18): Full Name ("John Doe") · Email Address ("name@example.com") · Password (eye toggle; strength meter of 4 bars (34:2438) – 3 green #10B981 + 1 neutral, caption "Strong password" in green) · Confirm Password (eye toggle) · Date of Birth ("MM / DD / YYYY") · Checkbox (checked, purple 20px r6): "I agree to the Terms of Service and Privacy Policy" (links in #F1F5F9 semibold).
* Submit gradient "Create Account"; divider "or sign up with"; social buttons; footer "Already have an account?" + purple "Sign In".
* Gaps vs compliance [ASSUMPTION/LEGAL-REVIEW]: no explicit 18+/21+ confirmation text (only DOB), no state/residency selector, no referral/affiliate code field, no marketing-consent opt-in, no Sweepstakes Rules acceptance, no CAPTCHA, no email-verification step (Home copy says "Verify your identity for instant access"). Implement DOB validation (age gate threshold configurable) and show the strength meter live (weak/fair/good/strong levels 1–4).
9. Component library list
9.1 Build these shared components (Phase 1)
Component
	Variants / props
	Source in Figma
	Logo
	size 36/40/48, wordmark on/off
	navbar 39:2766, footer, auth
	Navbar
	default (5 links + auth buttons), auth (minimal), activePath
	34:618
	NavLink
	active / inactive
	34:2522…
	Footer
	–
	34:1176
	Button
	primary-gradient, primary-solid, secondary-outline, ghost, success-green, white, card-play (outline with arrow), pill-link ("Play Now →" text); sizes sm/md/lg; loading/disabled
	hero 34:648/650, 34:635, 34:1093, 34:1173, 34:820
	Pill / EyebrowTag
	tint purple/amber/green, uppercase
	34:726…
	Badge
	HOT red, NEW green, FEATURED/POPULAR amber, RNG VERIFIED outline, MEGA JACKPOT, promo variants
	34:747, 34:798
	GlassCard
	radius 16/20/24/32, border normal/strong
	all cards
	SectionHeader
	eyebrow, title, subtitle, align
	34:724, etc.
	StatPill / StatsTicker
	dot colour, value, label
	34:700
	StarRating
	0–5 (+ half later), size 12
	34:664, 34:1278
	GameCard
	catalogue, home-grid, mini, similar, spotlight, hero-stack
	34:1266, 34:795, 34:772, 34:1756, 34:742
	FilterTabs
	segmented pills (home) / pill row (catalogue)
	34:730, 34:1246
	SearchInput
	icon, clear
	34:1259
	Pagination
	numbered with ellipsis, prev/next; blog variant with "Next"
	34:1579, 34:2294
	Accordion (FaqItem)
	collapsed 88px; expanded; two layouts (list, 2-col grid)
	34:1132, 34:2093
	StepCard
	number (01…) + title + text
	34:935, 34:1898, 34:2011
	FeatureCard / BenefitCard
	icon (default / green ring)
	34:960, 34:2027
	PromoCard
	badge tint
	34:1914
	TestimonialCard
	stars, quote, avatar, name, role
	34:989
	MetricCard
	value, label, icon
	34:1096
	CtaBanner
	gradient
	34:1170
	BlogCard, FeaturedPostBanner
	image, category, meta
	34:2192, 34:2174
	Breadcrumbs
	–
	89:2
	SpecTable
	label/value rows
	34:1732
	FeatureBullet
	check-circle + title + text
	34:1703
	Calculator
	stepper/slider, result
	34:2065
	SpinWheel
	idle / spinning / result / cooldown
	34:1892 (static)
	Form: TextField, PasswordField (eye toggle), PasswordStrength, DateField, Checkbox, SocialAuthButton, AuthCard, Divider
	default/focus/error/disabled
	34:2359, 34:2413
	GlowBackground
	purple/amber radial spotlights
	home bg, auth
	

9.2 Composition rule
Pages are composed only from these components + tokens. If a page needs a style not in Section 5, ask the PM.
9.3 Interaction states not designed [RECOMMENDATION – apply uniformly, show PM before shipping]
* Hover: buttons brighten ~8% and lift 1px; cards raise border to --border-strong and translate −2px; nav items text → #F1F5F9. Transition 150–200ms ease-out.
* Focus-visible: 2px --primary outline with 2px offset on all interactive elements.
* Disabled: 50% opacity, no pointer events. Loading: spinner inside button, label retained.
* Errors: border --danger, helper text 12px --danger; success: --success.
* prefers-reduced-motion: disable parallax/rotation/wheel easing animations.
10. Data model & backend/API requirements
Scope rule: Tier A = needed for the designed pages (build in Phases 1–8). Tier B = implied by the design but not designed or legally sensitive (Phase 9, gated). Everything is [ASSUMPTION] beyond what the screens literally show. Use Supabase Postgres; every table has id uuid pk, created_at, updated_at; RLS on by default.
10.1 Tier A – entities
Table
	Key fields
	Used by
	games
	slug (unique), title, genre (slots/table/jackpot), badge (hot/new/featured/popular/null), is_featured_spotlight, rtp_percent (numeric), rating (numeric 0–5), provider, volatility, max_win_ratio, min_bet_sc, max_bet_sc, short_description, long_description (3 paragraphs), cover_url, hero_art_url, sort_order, status (published/draft)
	Home, All Games, Detail
	game_features
	game_id, title, body, sort_order
	Detail "Game Features"
	game_specs
	game_id, label, value, sort_order (or columns above)
	Detail spec table
	game_similar
	game_id, similar_game_id, sort_order (or computed by genre)
	Similar Games
	profiles
	user_id → auth.users, full_name, date_of_birth, state_code [ASSUMPTION], referred_by_code, marketing_opt_in, age_verified_at
	Sign up
	favorites
	user_id, game_id (unique pair)
	"Add to Favorites"
	posts
	slug, title, excerpt, body_mdx, category (strategy/new-release/guide/education/affiliate/event), author_name, cover_url, read_minutes, published_at, is_featured
	Blog
	faqs
	scope (home/about/affiliates), question, answer, sort_order
	FAQ sections (answers needed from owner)
	promotions
	badge_label, tint, title, body, sort_order, active
	Free Spin promotions
	testimonials
	quote, name, role, rating, verified_source, consent_record
	Home (compliance: must be real)
	site_settings
	key/value: hero stats ($2M+, 50K+, $18,500, 60+), jackpot figure, CTA copy
	Ticker, hero
	legal_documents
	slug, title, body_md, version, effective_date
	Privacy, Terms, Rules...
	consents
	user_id, document_slug, version, accepted_at, ip
	Terms/Privacy acceptance at signup
	leads (optional)
	email, source, created_at
	Affiliate waitlist before Phase 9
	

10.2 Tier A – endpoints / server actions
* GET /api/games?category&q&page&pageSize (or server component data fetch) – filtered, paginated; returns total count; 12 per page.
* GET /api/games/[slug] – detail incl. features, specs, similar.
* POST/DELETE /api/favorites – authenticated toggle.
* Auth via Supabase: signUp(email, password, metadata), signInWithPassword, signInWithOAuth({google|apple|facebook}), resetPasswordForEmail, session refresh via middleware; server-side Zod validation, age check from DOB (threshold configurable), rate limiting on auth routes.
* GET /api/posts?page and /blog/[slug] data; sitemap.xml, robots.txt, RSS (optional).
* POST /api/affiliate-interest – stores lead (name, email, audience/channel, URL) until the affiliate system exists [ASSUMPTION].
* Geo/age gate middleware (Section 11) – returns /not-available for blocked jurisdictions.
* Admin: simplest path = Supabase Studio for content in Phases 1–8; a custom admin is out of scope unless requested.
10.3 Tier B – gated (do NOT build without PM + legal approval)
* Wallet & ledger: wallets (gold_coins, sweeps_coins), append-only ledger_entries (reason: welcome_bonus, daily_spin, game_play, redemption, adjustment), idempotency keys, transactional integrity.
* Daily spin: daily_spins (user_id, spun_at, prize_type, prize_amount, streak_count); server-side randomness and cooldown (24h); anti-abuse.
* Game integration: launching third-party game clients/iframes/SSO and wallet transfer ("wallet transfers" appear in copy) – depends on the game providers' APIs and agreements.
* Redemptions: redemptions (amount, method: cash_app/crypto/bank, status, KYC state, review notes), minimum thresholds, play-through (copy says 1x), identity verification (KYC) vendor, sanctions/AML screening, tax reporting.
* Affiliates: affiliates, referral_links/codes, referrals (attribution, cookie lifetime "lifetime tracking"), commissions (5%, ledger), payouts, dashboard, fraud controls, marketing-material library.
* Support: ticketing/live chat (copy claims 24/7 support).
* Responsible gaming tools: limits, cool-off, self-exclusion.
11. Legal & compliance considerations [LEGAL-REVIEW – this is a risk checklist, not legal advice]
The design describes a dual-currency sweepstakes casino. This category is under heavy, fast-moving regulation in the US. The owner must engage a gaming/sweepstakes attorney before launch and before building anything that handles coins, prizes or payouts. The marketing site must not make claims that cannot be substantiated.
11.1 Claims in the design that need verification before they go live
Claim (location)
	Concern
	"Legal in 45+ States" (Home 34:921, About 85:200) and "operates legally across the majority of US states with no gambling license required"
	Several US states have enacted explicit bans on online sweepstakes casinos in 2025–2026 (secondary sources as of Oct 2026 list, among others, California, Connecticut, Indiana, Louisiana, Maine, Montana, New Jersey, New York, Tennessee – with Oklahoma effective 1 Nov 2026 – and others such as Washington, Idaho, Michigan, Nevada blocking the model under existing law). A "45+ states" claim therefore appears out of date. Verify with counsel and replace with a state-specific eligibility statement. Some of these laws also reach affiliates/promoters and payment processors, which affects the Affiliates programme.
	"No Purchase Necessary" vs "welcome bonus … upon their first deposit" (Detail page para 3)
	Contradictory; a purchase-linked bonus must not be presented as a condition of winning. Align copy and the Official Rules.
	"Instant/under 60 seconds" vs "within 24 hours" withdrawals; "Zero waiting"
	Inconsistent timing; substantiate or soften.
	"Provably fair", "independently audited", "RNG Certified", "RNG VERIFIED"
	Needs actual third-party certification and a Game Fairness / RNG Certification page.
	"$2M+ Total Paid Out", "50K+ Active Players", "50,000+ players online worldwide", "$18,500 daily jackpot"
	Must be true and kept current; do not hard-code as live.
	Testimonials (Home, Affiliates), "Verified Winner", "Top Partner (2,400+ Referrals)", "$4k/month", "$5K/Month" blog title, calculator "$1,250/month"
	FTC rules on endorsements/fake reviews and earnings claims; need disclosure that results are not typical, and substantiation.
	"Juwa 2.0", "Orion Stars", "Fire Kirin", "VBlink", "Game Vault", "Ultra Panda", "Milky Ways", "Vegas Sweeps" etc.
	These are names of existing third-party sweepstakes-game brands. Confirm licensing/distribution rights and trademark permission, and what "Play Now" actually launches.
	"Cash App, crypto, bank transfer" redemptions
	Payment-processor acceptance, AML/KYC, sanctions screening, tax-reporting duties, and money-transmission rules.
	

11.2 Required pages & mechanisms (not in the design – owner/legal must supply text)
1.  Official Sweepstakes Rules (sponsor identity, eligibility, entry methods, free Alternative Method of Entry e.g. mail-in with address, odds statement, prize details, redemption terms, void-where-prohibited list, dispute/arbitration, governing law). Link from Free Spin fine print, signup, footer.
2.  Terms of Service, Privacy Policy, Responsible Play (limits, self-exclusion, help resources such as the National Problem Gambling Helpline), Game Fairness, RNG Certification, Contact/Support with operator legal name and address.
3.  Age and eligibility gate: design shows only a Date of Birth field and "aged 18 or older" in fine print. Decide minimum age (18 vs 21 and state variations) and enforce server-side; consider an identity/age-verification vendor (KYC) before any redemption.
4.  Geo-restriction: block or restrict ineligible jurisdictions by state/country (IP geolocation + self-declared state at signup + billing/KYC checks). Page /not-available. Maintain the restricted-state list in config (owner/legal controlled).
5.  Cookie consent & privacy: consent banner (granular; analytics/ads off until consent), privacy-rights requests (access/delete/opt-out of sale/sharing where applicable), data-retention policy, children's data exclusion.
6.  Responsible gaming: footer badge exists; add limits/self-exclusion tooling in Phase 9 and visible help resources.
7.  Affiliate programme terms: disclosure requirements (FTC endorsement guides), prohibited promotion practices, state restrictions, payout rules, tax forms; the programme may itself be restricted in some states.
8.  Accessibility (WCAG 2.1 AA) as a legal-risk reducer (Section 12).
9.  Records: store consent versions and timestamps (consents table), audit log for ledger/redemption actions (Phase 9).
10.  Disclaimers: "No purchase necessary. Void where prohibited. 18+/21+. Terms apply." in footer and near any promotional claim, text supplied by counsel.
11.3 Implementation guidance for AntiGravity
* Put all legal/claim copy in src/content/legal-claims.ts with a // LEGAL-REVIEW marker and a single exported restrictedStates config; build the gating hooks (middleware, consent banner, DOB validation) but ship placeholder legal pages marked "Draft – pending legal review" and noindex until the owner supplies approved text.
* Do not implement purchases, payouts or "real prize" language beyond the copy in the design without PM approval.
12. SEO, analytics, performance & accessibility
SEO
* Unique <title> and meta description per page (e.g. Home: "99sweepstakes – Play Premium Sweepstakes Games" [ASSUMPTION], to be approved), canonical URLs, Open Graph/Twitter cards (use logo + hero art), sitemap.xml, robots.txt, semantic single <h1> per page (the Figma H1s are listed in Section 8).
* JSON-LD: Organization, WebSite (+ SearchAction for /games?q=), BreadcrumbList (detail pages), FAQPage (Home, About, Affiliates once answers exist), Article (blog), ItemList (catalogue). Avoid Product/Review/AggregateRating markup on unverifiable ratings.
* SEO text blocks (About/Home/All Games) must be real rendered HTML text, not images. De-duplicate the repeated paragraphs.
* Placeholder legal pages, auth pages and /not-available → noindex. Internal linking per footer and nav. Clean slugs (/games/juwa-2-0).
* Note: search engines and ad platforms restrict gambling-style content; owner should check policies for any paid acquisition.
Analytics (only after consent): page views, CTA clicks (Join, Start Playing Free, Create Free Account, Play Now, Apply Now), signup funnel (view → start → complete), search/filter usage, FAQ opens, calculator interactions, free-spin interactions. Use a typed track(event, props) wrapper so the provider can be swapped.
Performance targets (mobile, Lighthouse CI): LCP < 2.5s, CLS < 0.1, INP < 200ms, performance ≥ 90, total JS per route < 200KB gzipped where feasible. Use next/image (WebP/AVIF, explicit sizes, priority only for hero), next/font with display: swap and subsets, lazy-load below-the-fold sections, avoid layout shift from glow backgrounds (use CSS gradients, not huge images), compress the 52MB asset set (PNG → WebP/AVIF; typical card ≤ 60KB).
Accessibility (WCAG 2.1 AA): semantic landmarks (header/nav/main/footer), skip link, keyboard-operable nav/accordion/filters/pagination/wheel, aria-expanded on FAQ, aria-current="page" on active nav, visible focus ring, form labels + error association (aria-describedby), password toggle with accessible name, alt text for game art (decorative icons aria-hidden), prefers-reduced-motion. Contrast watch-list (computed): #64748B on #0A0A0F = 4.15:1 and on #12121E 3.9:1 (below the 4.5:1 AA minimum for the 11–12px fine print/copyright); #7C3AED text on #0A0A0F = 3.47:1 (eyebrow/links/footer headings at 11–13px fail AA for small text); white text on #10B981 = 2.54:1 (green affiliate buttons, NEW badge) and white on #F59E0B = 2.15:1 (FEATURED/POPULAR badges, right end of the brand gradient on buttons) fail AA; white on #EF4444 = 3.76:1 (9px HOT badge) fails; white on #7C3AED = 5.7:1 passes. Body #94A3B8 on dark = 7.7:1 passes. Ask the PM before altering colours; propose accessible alternatives (e.g. lighten fine-print to #94A3B8) in the report.
13. Responsive strategy
The design is desktop-only (1440 canvas). [RECOMMENDATION – PM proposal, owner to approve or supply mobile frames]
Breakpoint
	Width
	Behaviour
	xl (design)
	≥ 1280
	Exact Figma layout; container max-width 1140 + 24px gutters, centred
	lg
	1024–1279
	Same structure, container fluid with 24px gutters; hero visual scales
	md
	768–1023
	4-col game grids → 3 (catalogue) / 2 (home); 3-col card rows → 2 then 1; two-column sections stack (hero text above visual; detail sidebar below content); navbar collapses to logo + hamburger drawer with the 5 links + Sign In/Join
	sm
	360–767
	Single column; H1 56 → 36–40, H2 40 → 28; buttons full-width in hero; filter tabs and ticker become horizontally scrollable; game grids 1–2 columns; footer columns stack 2×2; auth card full-width with 16–24px padding
	

Principles: never hide content or CTAs on mobile; keep tap targets ≥ 44px; the rotated hero cards simplify to a single card stack on small screens; pagination shows prev/next + current page on sm. Ask the owner for mobile Figma frames before Phase 7; until then implement the above and mark all mobile decisions // TODO(PM): mobile.
14. Phased build plan with milestones & acceptance criteria
Phase
	Name
	Output (milestone)
	Acceptance criteria (PM review checklist)
	0
	Foundations
	Repo, tooling, tokens, fonts, assets, layout shell, CI
	App boots; pnpm lint/typecheck/test/build green; tokens file matches Section 5; Outfit + Inter via next/font; assets in public/ optimised; README + docs/BUILD_GUIDE.md; .env.example; Playwright + Lighthouse CI configured
	1
	Design system & global components
	Navbar, Footer, Buttons, Pills, Badges, Cards, Inputs, Accordion, StarRating, SectionHeader + /styleguide page
	Every component rendered with all variants on /styleguide; pixel check vs Figma nodes in 9.1 (±1px); keyboard + focus works; axe: no critical issues
	2
	Home page
	/ complete with mock content
	All 12 sections match 34:617 at 1440 (visual diff ≤ 2% or reviewed manually); CTAs route correctly; copy verbatim from content files; FAQ accordion works; hero cards rotation/shadows exact
	3
	Catalogue
	/games, /games/[slug] with seeded 12 games (Appendix B), filters, search, pagination, breadcrumbs, similar games
	Matches 34:1217 and 34:1639; filters/search/pagination URL-driven and server-rendered; 404 for unknown slug; all 12 detail pages render from data; RTP/rating from DB
	4
	Content pages
	/free-spin (UI + wheel animation stub), /affiliates (calculator), /about, /blog + /blog/[slug] (MDX)
	Match 34:1863, 34:1976, 85:18, 34:2148; calculator live with agreed formula; blog list paginated, article template built [pending approval]; FAQ content file in place
	5
	Auth & accounts
	/login, /signup, forgot/reset, email verification, OAuth (Google/Apple/Facebook), session handling, favourites, minimal /account
	Match 34:2345, 34:2398; validation & strength meter; DOB age gate server-side; errors/loading states designed per 9.3 and approved; RLS tests pass; rate limiting; no secrets in client
	6
	Compliance scaffolding
	Cookie consent, age/geo gate, legal page shells (draft, noindex), disclaimers, consents logging, responsible-gaming links
	Banner blocks analytics until consent; restricted-state config drives /not-available; legal pages exist with placeholder markers; claims centralised; checklist from Section 11 signed off or deferred in writing
	7
	Responsive, a11y, performance, SEO
	Mobile/tablet layouts, metadata, JSON-LD, sitemap, analytics events
	Lighthouse (mobile) ≥ 90 perf, ≥ 95 a11y/SEO/best-practices on key pages; axe clean; screenshots at 360/768/1024/1440 reviewed by PM
	8
	QA, hardening & launch prep
	E2E suite, error pages, monitoring, staging deploy, handoff docs
	Playwright e2e for main flows green; 404/500 pages; staging URL; runbook; PM sign-off; legal go/no-go received
	9
	GATED transactional features
	Wallet, daily spin backend, game launch, redemptions, affiliate tracking/payouts
	Only starts after owner + counsel approval, provider agreements, payments/KYC vendor chosen; separate spec to be written by PM
	

15. Step-by-step prompts to paste into AntiGravity
Conventions: replace nothing in brackets unless told; always attach/keep available docs/BUILD_GUIDE.md, the screenshots folder and 99sweepstakes-assets/. If the Figma MCP connector is available in your AntiGravity workspace, also use it (fileKey uwY6q9jCv5dUQrY3bHzGoa, call get_design_context per node id listed in each phase); otherwise rely on this document, screenshots and the asset export.
Phase 0 prompt – Foundations
You are building 99sweepstakes.com. Read docs/BUILD_GUIDE.md fully, especially Section 1 (Rules), 4 (Stack) and 5 (Design tokens). Do not write feature code yet.

Task (Phase 0 – Foundations):
1. Scaffold a Next.js (App Router) + TypeScript + Tailwind CSS project with pnpm, ESLint, Prettier, Vitest + React Testing Library, Playwright. Add strict TS, path alias @/*.
2. Create src/styles/tokens.css and the Tailwind theme with EVERY token from Section 5 (colours, gradients, radii, shadows, blur, type styles). Names must match the guide.
3. Load Outfit (400-900) and Inter (400-800) with next/font. Set body bg #0A0A0F, text #94A3B8.
4. Copy assets from 99sweepstakes-assets/ into public/ (brand/, games/, blog/, home/) and src/assets/icons/. Convert PNGs to WebP/AVIF at sensible widths via a script (pnpm assets:optimize). Keep the large original PNGs out of the production bundle (e.g. in /design-assets-source, git-ignored or Git LFS) and commit only optimised files.
5. Create src/content/ (site.ts, nav.ts, footer.ts, legal-claims.ts) holding nav links, footer columns and site copy from Sections 6 and 8 verbatim.
6. Create the root layout with a placeholder for Navbar/Footer, <main id="main"> and a skip link.
7. Add GitHub Actions (or equivalent) running lint, typecheck, test, build. Add README, .env.example (Supabase URL/anon key placeholders), docs/BUILD_GUIDE.md.
8. Commit on branch phase-0-foundations using Conventional Commits.
Acceptance: Section 14, Phase 0. Report back in the format required by Rule 8 and wait for approval.
Phase 1 prompt – Design system & global components
Phase 1 – Design system and global components. Read Sections 5, 6, 9 and 9.3 of docs/BUILD_GUIDE.md.
Build, with props/variants exactly as in the Section 9.1 table: Logo, Navbar (default + auth variants, activePath, aria-current), Footer, Button (all variants/sizes/loading/disabled), Pill/EyebrowTag, Badge, GlassCard, SectionHeader, StarRating, Breadcrumbs, SpecTable, FeatureBullet, StatPill/StatsTicker, FilterTabs, SearchInput, Pagination, Accordion (Radix), StepCard, FeatureCard, PromoCard, TestimonialCard, MetricCard, CtaBanner, GlowBackground, form primitives (TextField, PasswordField with eye toggle, Checkbox, SocialAuthButton, Divider, AuthCard).
Rules: use tokens only (no raw hex in components), match Figma node specs (Navbar 34:619, Footer 34:1176, buttons 34:648/34:650/34:635, pills 34:726, cards 34:742/34:1266/34:795/34:772, FAQ 34:1132, pagination 34:1579/34:2294, auth card 34:2359). Hover/focus/disabled/error states follow Section 9.3 and must be listed in your report for PM approval.
Create a /styleguide route (noindex) showing every component and variant. Add unit tests for Button, Accordion, Pagination, StarRating, PasswordStrength logic.
Branch phase-1-design-system. Acceptance: Section 14 Phase 1. Provide side-by-side screenshots of /styleguide against Figma crops. Then stop and report.
Phase 2 prompt – Home page
Phase 2 – Home page (route "/"). Figma frame 34:617 (1440x7459). Read Section 8.1 and implement all 12 sections in order using Phase 1 components.
Details: hero with rotated cards (-8deg / +6deg), shadows and image crops exactly as specified; gradient H1 line; ticker; Trending Games with working All/Slots/Table/Jackpot/New client-side filter over mock data; 4-card "More Games" grid; SEO text using the CLEAN About-page copy (8.6), not the duplicated Home copy; 4 how-to steps; 3 trust cards; 3 testimonials; referral section with green accent; FAQ accordion driven by src/content/faqs.ts (answers are TODO(PM) placeholders - do NOT invent answers; render a visible dev-only "Answer pending" state); CTA banner; footer. Copy verbatim, kept in src/content. Page background glows per 5.1.
Navigation: Start Playing Free and Create Free Account -> /signup; How It Works -> #how-to-play; More Games -> /games; Join the Affiliate Program -> /affiliates; Play Now -> game detail slug for now (mock) - note in report.
Add metadata (title/description placeholders marked TODO(PM)), a Playwright visual snapshot at 1440 and a mobile-safe fallback layout per Section 13 (mark TODO(PM): mobile).
Branch phase-2-home. Compare against the Figma screenshot section by section and list every deviation. Report per Rule 8 and stop.
Phase 3 prompt – Catalogue and game detail
Phase 3 – Catalogue. Figma frames 34:1217 (All Games - canonical; ignore duplicate 85:275) and 34:1639 (Game Detail). Read Sections 8.2, 8.3, 10.1 and Appendix B.
1. Set up Supabase (local via supabase CLI) with migrations for games, game_features, game_specs, game_similar and a seed file with the 12 games from Appendix B (use asset covers) plus full Juwa 2.0 detail content from Section 8.3. For the other 11 games create clearly marked placeholder descriptions/features/specs "TODO(PM): content pending" - do not invent real game details.
2. /games: hero, controls bar (All, Slots, Table Games, Jackpots, New, Popular + search), 4x3 grid, pagination (page size 12). State lives in the URL query string; server-rendered; debounce search 300ms; empty state "No games match your search." (flag for PM approval).
3. /games/[slug]: breadcrumb, hero card, About, Game Features, Technical Specifications, Similar Games. generateStaticParams + generateMetadata. 404 for unknown slugs.
4. Play Now: if logged out go to /signup; if logged in show a modal "Game launch coming soon" (placeholder - Phase 9). Add to Favorites: UI toggle wired in Phase 5; for now local state + TODO.
5. Unit tests for filter/search/pagination logic; Playwright test for the browse -> detail flow.
Branch phase-3-catalogue. Report per Rule 8. Flag the RTP mismatch (Section 16) and wait for PM's answer instead of choosing.
Phase 4 prompt – Content pages
Phase 4 - Free Spin, Affiliates, About, Blog. Figma frames 34:1863, 34:1976, 85:18, 34:2148. Read Sections 8.4-8.7.
- /free-spin: hero, 500px wheel (use freespin__wheel.svg as the visual; build an accessible SpinWheel component with idle/spinning/result/cooldown states driven by a mock server action; prizes list is TODO(PM) - use placeholder labels and say so), How It Works, Current Promotions (from promotions content), terms box linking to /sweepstakes-rules.
- /affiliates: hero, steps, 3x2 benefits, Commission Calculator (stepper/slider; formula in src/content/affiliate.ts with constant AVG_MONTHLY_COMMISSION_PER_PLAYER = 12.5 as a PM-pending assumption so 100 players = $1,250.00), testimonial, 2-column FAQ. Apply Now and Join buttons open a lead form (name, email, channel, URL) saving to affiliate leads - NOT a real affiliate system.
- /about: SEO block (clean copy), highlight cards, FAQ.
- /blog: hero, featured banner, 3x2 grid, pagination (6 per page), MDX-based posts with typed front matter and a /blog/[slug] article template (create simple placeholder article bodies marked TODO(PM)); include the 7 posts from Section 8.7.
Branch phase-4-content. Same quality gates and report as before.
Phase 5 prompt – Auth & accounts
Phase 5 - Authentication. Figma frames 34:2345 (Log In) and 34:2398 (Sign Up). Read Sections 8.8, 8.9, 10, 11.
Implement with Supabase Auth: email+password sign up/login, Google/Apple/Facebook OAuth (buttons per design; provider keys via env; hide or disable a provider if not configured), forgot/reset password and email verification pages (design not provided: build minimal screens in the same AuthCard style and list them for PM approval), logout, protected routes middleware.
Sign-up form fields exactly: Full Name, Email, Password (live 4-level strength meter; label text Weak/Fair/Good/Strong - the design shows only "Strong password"), Confirm Password, Date of Birth (MM / DD / YYYY, masked), Terms/Privacy checkbox. Validate with Zod on client AND server. Enforce minimum age server-side from config MIN_AGE (default 18, TODO(PM)); store profiles row; log consent in consents table with document versions.
Do NOT add fields that are not in the design without asking (state, referral code, marketing opt-in are open questions).
Implement favourites (Add to Favorites toggle) with RLS. Add error/loading/success states per 9.3 and list them for approval. Rate-limit auth endpoints. Write RLS tests and Playwright tests for sign up, login, logout, favourite.
Branch phase-5-auth. Report per Rule 8.
Phase 6 prompt – Compliance scaffolding
Phase 6 - Compliance scaffolding. Read Section 11 fully. This is NOT legal advice; do not write legal text yourself.
1. Cookie consent banner + preferences modal; analytics and any non-essential scripts load only after consent. Store choice in a cookie; provide a footer "Cookie settings" link.
2. Geo/age gate: middleware that reads the visitor's region (Vercel geo headers or a pluggable provider) and checks src/config/restricted-states.ts (empty by default, TODO(PM/legal)); redirects restricted visitors to /not-available (simple page in brand style - ask PM to approve copy). Add a state/region field to sign-up ONLY if the PM confirms.
3. Create legal page shells at /privacy, /terms, /responsible-play, /game-fairness, /rng-certification, /sweepstakes-rules, /contact with a visible "Draft - pending legal review" banner, noindex, content loaded from legal_documents/MDX so counsel text can be dropped in. Wire all footer links.
4. Centralise every claim from Section 11.1 in src/content/legal-claims.ts with LEGAL-REVIEW comments; produce a docs/CLAIMS_REGISTER.md listing each claim, where it appears (file + route), and status (unreviewed).
5. Add the visible disclaimers placeholders near CTAs/forms (text constants, to be supplied by counsel).
Branch phase-6-compliance. Report per Rule 8, including the claims register.
Phase 7 prompt – Responsive, accessibility, performance, SEO
Phase 7 - Responsive + a11y + performance + SEO. Read Sections 12 and 13.
1. Implement/finish responsive layouts at 360, 768, 1024, 1440 for every page (if mobile Figma frames exist, follow them; otherwise follow Section 13 and mark TODO(PM): mobile). Mobile nav drawer with focus trap.
2. Accessibility pass: axe on every route, keyboard-only walkthrough, focus rings, aria attributes, contrast watch-list from Section 12 (do not change colours - propose fixes in the report).
3. Performance: image sizes/formats, font subsetting, lazy loading, bundle analysis, Lighthouse CI budgets.
4. SEO: per-page metadata, canonical, OG images, sitemap.xml, robots.txt, JSON-LD (Organization, WebSite, BreadcrumbList, FAQPage, Article, ItemList), noindex for draft/legal/auth pages.
5. Analytics: typed track() wrapper and the events listed in Section 12, gated by consent.
Branch phase-7-polish. Provide Lighthouse and axe reports plus screenshots at all four widths. Report per Rule 8.
Phase 8 prompt – QA & launch prep
Phase 8 - QA and launch prep. Add Playwright e2e covering: browse -> filter -> detail; sign up -> verify -> login -> favourite -> logout; FAQ expand; affiliate lead form; cookie consent; geo gate. Add 404/500 pages in brand style, Sentry (optional, behind env), security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy), robots/sitemap check, env validation at boot, and a staging deployment guide in docs/DEPLOY.md (Vercel + Supabase), plus docs/RUNBOOK.md (env vars, migrations, rollbacks, how to edit content). Run a final visual regression versus all Figma frames. Branch phase-8-qa. Report per Rule 8 and list every remaining TODO(PM) and LEGAL-REVIEW item in one table.
Phase 9 – Gated (do not start)
Do NOT start Phase 9. Wallet, spin backend, game launch, redemptions and affiliate payouts require a separate PM specification after owner and legal approval.
16. Design inconsistencies & content issues found in the Figma file
#
	Where
	Issue
	Suggested handling
	1
	Frames 34:1217 and 85:275
	Two frames both named "all-games-page"; 85:275 is a shorter variant (4 cards + "More Games")
	Use 34:1217; owner to delete the other
	2
	Juwa 2.0 RTP
	Catalogue "98.4%" vs detail page "96.5%" (hero + spec table)
	Owner decides; store one value
	3
	Home grid RTP
	All 4 Home cards show "RTP: 98.4%" while catalogue shows different values for the same games (Game Vault 98.5, Ultra Panda 97.5, VBlink 96.4, Golden Treasure 98.2)
	Pull from one source of truth
	4
	Filter labels
	Home: Table/Jackpot; Catalogue: Table Games/Jackpots
	Display per screen, one data enum
	5
	Home SEO text
	Paragraphs duplicated; "…Sweeps Coins. we provide over 60…" artefact (missing "At 99sweepstakes,")
	Use About-page version
	6
	Copy year
	"…in 2025" (Home closing paragraph, blog featured "…in 2025", all posts 2025) vs footer "© 2026"
	Owner to update dates/year
	7
	Welcome bonus
	"500 Free Gold Coins + 5 Sweeps Coins on complete account registration" (Free Spin) vs "upon their first deposit" (Detail) vs "No Purchase Necessary"
	Align; legal
	8
	Payout speed
	"Under 60 seconds" (steps, features, blog) vs "within 24 hours" (highlight card, affiliate FAQ)
	Align; substantiate
	9
	Prototype nav
	Free Spin links go to wrong frames (7.2); Home/All Games self-links missing
	Build per 7.1
	10
	Active nav on Home
	No nav item highlighted on Home frame, while other pages highlight the current item
	Apply active state to "Home"
	11
	FAQ
	Home/About answers missing; Affiliates has 1 of 4 answers; accordion expanded state not designed
	Owner supplies copy; design expanded state
	12
	Calculator
	$1,250 for 100 players is not derivable from "5%" without an assumption
	Owner supplies formula
	13
	Stars
	Spotlight card shows 0/5 filled stars; other cards 4/5; hero cards 5/5
	Ratings need a data source; ask what is intended
	14
	Names reused
	Blog authors (Marcus T., Jessica L., David P.) = testimonial "players"
	Confirm real authors
	15
	Free Spin
	Wheel is static art; no prize list, spin button, streak UI, login prompt/CTA
	Needs design
	16
	Blog
	Not in navbar; no article page; "Player Reviews" page referenced in footer but not designed
	Add to nav? design pages
	17
	Auth
	No error/empty/loading states; no forgot-password; social glyphs are text-font glyphs ("Google", "Apple", "Facebook-f" are Font Awesome Brands)
	Use brand SVG/FA icons
	18
	Layer naming
	Social buttons all named "btn-social-google"; stacked duplicate FAQ layers on Affiliates; "Play Now" gradient vs solid on different cards
	Follow visuals not names
	19
	Mobile
	No mobile/tablet frames at all
	Request designs / approve Section 13
	20
	Contrast
	Fine print #64748B 4.15:1; white text on green/amber (2.5:1 / 2.2:1) and on red 9px badges; purple small text 3.5:1 (Section 12)
	Propose accessible alternatives; PM approves any colour change
	21
	Hero tag
	Copy says "players online worldwide" while the site targets US-only eligibility
	Owner to confirm wording
	22
	Logo
	Raster 1080px PNG (appears to have a white/opaque background when viewed on its own – verify transparency); fine detail of the "SWEEPSTAKES" banner is illegible at 36–40px
	Request transparent vector logo and favicon set
	

17. Open questions for the owner
Business & legal (blockers for launch)
1.  Who is the operating legal entity, where is it based, and which counsel is engaged for a sweepstakes/gaming review? Are Gold/Sweeps Coin mechanics and cash redemption actually intended for launch, or is this a marketing/lead-generation site first?
2.  Which jurisdictions will be served? Provide the approved restricted-state list; confirm minimum age (18 or 21) and the "45+ states" wording.
3.  Who supplies the Official Sweepstakes Rules, free Alternative Method of Entry (mail-in address), Terms, Privacy Policy, Responsible Play and Game Fairness / RNG Certification text? Which RNG auditor?
4.  Game rights: are Juwa 2.0, Orion Stars, Fire Kirin, VBlink, Game Vault, Ultra Panda, Milky Ways, Vegas Sweeps, Golden Treasure, Panda Master, Cash Machine, Lucky Star licensed/distributed? How does "Play Now" launch them (provider URL, iframe, download, SSO)? Is "wallet transfer" a real feature?
5.  Payments: which methods exactly (Cash App, which crypto, bank)? Which processor/KYC vendor? Are real payouts "under 60 seconds" or "within 24 hours"?
6.  Are testimonials, "$2M+ paid out", "50,000+ players", "$18,500 daily jackpot", "2,400+ referrals" real and documentable?
Product
7.  Are mobile/tablet designs coming? If not, approve Section 13.
8.  Free Spin: prize table and probabilities, streak rules, cooldown, login requirement, what a logged-out visitor sees (CTA?).
9.  Welcome bonus exact rules (500 GC + 5 SC on registration?), play-through (1x?), daily login amounts.
10.  Affiliates: application flow, tracking method (link/code, cookie lifetime), payout threshold (20 SC in FAQ), the formula behind $1,250 per 100 players, geographic eligibility (FAQ item has no answer), who approves affiliates.
11.  Provide FAQ answers (6 on Home/About, 3 missing on Affiliates) and the expanded-state design.
12.  Account area: what does a logged-in user see (balance, history, favourites, profile)? Is "Join" replaced by a profile menu when logged in?
13.  Catalogue: where do the other 48+ games come from; final genre list; are RTP and ratings real data; what do star ratings represent (users or editorial)? Page size and total (8 pages shown).
14.  Blog: article authoring (MDX in repo vs CMS), real authors, whether to add Blog to the navbar, categories list; is there a newsletter?
15.  Sign-up: add state/region, referral code, marketing opt-in, CAPTCHA? Email verification required before play? Social login providers confirmed (Google/Apple/Facebook)?
16.  Support: live chat / email / ticketing for "24/7 support"; Contact page content; social links (footer has a "socials" container but no icons).
17.  Branding: transparent/vector logo, favicon/app icons, OG image, brand name casing ("99sweepstakes" vs "99SweepStakes").
18.  Tech: confirm Next.js + Supabase + Vercel, domain/DNS, environments (staging/prod), analytics provider, error monitoring, email provider (transactional email for verification/reset).
19.  Which of the 11 frames is final — delete duplicate 85:275? Is "Final UI" the only page to implement?
20.  SEO/ads: target keywords, whether paid acquisition is planned (platform policies for gambling-like content).
Appendix A – Figma node index
Frame
	Node id
	Size
	Route
	Home (99sweepstakes-fresh-redesign)
	34:617
	1440×7459
	/
	All Games (canonical)
	34:1217
	1440×2521
	/games
	All Games (older variant)
	85:275
	1440×1837
	– (ignore)
	Game Detail – Juwa
	34:1639
	1440×2545
	/games/[slug]
	Free Spin
	34:1863
	1440×2363
	/free-spin
	Affiliates
	34:1976
	1440×3319
	/affiliates
	About Us
	85:18
	1440×2180
	/about
	Blog
	34:2148
	1440×2368
	/blog
	Log In
	34:2345
	1440×907
	/login
	Sign Up
	34:2398
	1440×1231
	/signup
	

Key sub-nodes — Home: nav 34:618, hero 34:638, ticker 34:700, trending 34:723, more-games 34:788, SEO 34:915, how-to 34:930, trust 34:953, testimonials 34:982, referral 34:1068, FAQ 34:1125, CTA 34:1169, footer 34:1176. All Games: hero 34:1240, controls 34:1245, grid 34:1264, pagination 34:1579. Detail: breadcrumb 89:8, hero 34:1662, columns 34:1695. Free Spin: hero 34:1886, wheel 34:1891, steps 34:1895, promos 34:1911, terms 34:1930. Affiliates: hero 34:1999, steps 34:2008, benefits 34:2024, calculator 34:2065, testimonial 34:2079, FAQ 34:2090. About: SEO 85:194, FAQ 85:209. Blog: hero 34:2169, featured 34:2174, grid 34:2189, pagination 34:2294. Auth: login card 34:2359, signup card 34:2413.
Appendix B – Game catalogue (from All Games frame 34:1217)
#
	Slug
	Title
	Genre
	Badge
	RTP (catalogue)
	Stars
	Cover file
	1
	juwa-2-0
	Juwa 2.0
	Slots
	HOT
	98.4% (detail page says 96.5%)
	4/5
	games/juwa-2-0__cover-1248x832.png
	2
	milky-ways
	Milky Ways
	Slots
	NEW
	97.8%
	4/5
	games/milky-ways__...
	3
	orion-stars
	Orion Stars
	Slots
	–
	98.1%
	4/5
	games/orion-stars__...
	4
	vegas-sweeps
	Vegas Sweeps
	Slots
	HOT
	96.9%
	4/5
	games/vegas-sweeps__...
	5
	game-vault
	Game Vault
	Jackpot
	NEW
	98.5%
	4/5
	games/game-vault__...
	6
	ultra-panda
	Ultra Panda
	Table
	–
	97.5%
	4/5
	games/ultra-panda__...
	7
	vblink
	VBlink
	Slots
	–
	96.4%
	4/5
	games/vblink__...
	8
	golden-treasure
	Golden Treasure
	Jackpot
	HOT
	98.2%
	4/5
	games/golden-treasure__...
	9
	fire-kirin
	Fire Kirin
	Table
	–
	97.1%
	4/5
	games/fire-kirin__...
	10
	panda-master
	Panda Master
	Slots
	–
	96.8%
	4/5
	games/panda-master__...
	11
	cash-machine
	Cash Machine
	Slots
	NEW
	95.9%
	4/5
	games/cash-machine__...
	12
	lucky-star
	Lucky Star
	Slots
	–
	96.5%
	4/5
	games/lucky-star__...
	

Home-grid badges (separate): Game Vault NEW, Ultra Panda FEATURED, VBlink HOT, Golden Treasure POPULAR. Genres "Fire Kirin = Table" conflicts with the blog calling it a "fish game" – confirm. Star count shown on cards is 4 filled + 1 empty in the catalogue (verify per card in Figma when implementing).
Appendix C – Asset inventory (99sweepstakes-assets/)
Path
	Contents
	logo-99sweepstakes-1080.png
	Brand logo 1080×1080
	images/games/*
	12 catalogue covers (1248×832) + juwa-2-0__detail-hero-1184x864.png
	images/home/*
	Hero centre/left/right cards, spotlight (384px), 2 mini-card images
	images/thumbs/*
	Similar-games thumbs (Milky Ways, Orion Stars, Vegas Sweeps, Golden Treasure, 1024px) and 4 Home-grid images (Game Vault, Ultra Panda, VBlink, Golden Treasure – verify mapping visually)
	images/blog/*
	featured-banner-1536x672.png + 6 card images (1344×768) in card order
	icons/*.svg
	~50 SVGs named <page>__<layer>.svg: stars, arrows, search, plus, check, check-circle, eye, heart, quote, shield, gift, zap, percent, infinity, headset, chart-line, folder, a-arrow-up, arrow-down-up, pulse dots, freespin__wheel.svg, glows
	README.md
	Export notes
	

Figma asset URLs expire after about 7 days; the box copies are the durable source. Social brand glyphs (Google/Apple/Facebook) are not exported – use Font Awesome Brands or licensed SVGs. Raw assets total ≈52MB: optimise before committing.
End of document.
99sweepstakes.com – AntiGravity Build Guide  ·  v1.0  ·  Page

