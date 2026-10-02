# 99sweepstakes.com – Legal Claims Register

**Version:** 1.0  
**Date:** October 2026  
**Status:** Pending Legal Counsel Review  
**Source Document:** [docs/BUILD_GUIDE.md](file:///C:/Users/CZ%203/.gemini/antigravity-ide/scratch/99sweepstakes.com/docs/BUILD_GUIDE.md) Section 11.1

This register catalogs every marketing, promotional, geographic, and operational claim visible in the 99sweepstakes Figma design (`uwY6q9jCv5dUQrY3bHzGoa`) that requires formal substantiation, regulatory verification, or legal review prior to production launch.

---

## 1. Marketing & Compliance Claims Register

| # | Claim Statement | Locations in Design | Route(s) | Regulatory / Legal Concern | Current Status |
|---|---|---|---|---|---|
| **1** | *"Legal in 45+ States"* / *"operates legally across the majority of US states with no gambling license required"* | Home (`34:921`), About (`85:200`) | `/`, `/about` | Multiple US states enacted direct statutory sweepstakes restrictions or bans in 2024–2026 (including CA, CT, ID, IN, LA, ME, MI, MT, NV, NJ, NY, TN, WA). Claim is likely inaccurate. | **UNREVIEWED** (Pending gaming counsel state review) |
| **2** | *"No Purchase Necessary"* vs *"welcome bonus … upon their first deposit"* | Free Spin (`34:1930`), Game Detail para 3 (`34:1695`) | `/free-spin`, `/games/[slug]` | Contradictory. A sweepstakes game cannot require a deposit or purchase as a condition of winning prizes under federal/state law. | **FLAGGED FOR REMOVAL** (Remove "first deposit" wording) |
| **3** | *"Instant crypto payouts in under 60 seconds"* vs *"Withdrawals within 24 hours"* / *"Zero waiting"* | Home (`34:646`, `34:959`), Blog (`34:2189`), Affiliates FAQ (`34:2090`) | `/`, `/blog`, `/affiliates` | Inconsistent withdrawal timing SLA. FTC truth-in-advertising guidelines require timing claims to reflect actual real-world processing times post-KYC. | **UNREVIEWED** (Must align and substantiate) |
| **4** | *"Provably fair RNG technology"*, *"independently audited"*, *"RNG VERIFIED"* | Home (`34:742`, `34:959`), Game Detail (`34:1695`), Blog (`34:2189`) | `/`, `/games/[slug]`, `/blog` | Requires actual certification by accredited testing laboratories (e.g. GLI, iTech Labs, BMM Testlabs). Page `/rng-certification` must display certificate. | **UNREVIEWED** (Pending lab certificate) |
| **5** | *"$2M+ Total Paid Out"*, *"50K+ Active Players"*, *"50,000+ players online worldwide"* | Home live ticker (`34:700`), hero tag (`34:640`), CTA banner (`34:1169`) | `/`, `/signup`, `/account` | FTC substantiation requirement. Metrics cannot be hardcoded or fabricated for marketing proof. | **UNREVIEWED** (Must verify against production metrics) |
| **6** | *"Daily jackpots up to $18,500"* / *"Ready to drop instantly on any game play"* | Home hero (`34:652`), Game Detail (`34:1695`) | `/`, `/games/[slug]` | Odds, seed amounts, and funding rules must be specified in the Official Sweepstakes Rules. | **UNREVIEWED** (Pending math model and rules) |
| **7** | *"5% lifetime recurring commission"*, *"No maximum caps or limit on earnings potential"* | Home (`34:1068`), Affiliates (`34:1976`) | `/`, `/affiliates` | Affiliate promotional practices are regulated under FTC Guides Concerning the Use of Endorsements and Testimonials. Clear partner agreement required. | **UNREVIEWED** (Requires partner agreement terms) |
| **8** | *"Assumes average play volume. $1,250.00 / month for 100 active referrals"* | Affiliates calculator (`34:2065`) | `/affiliates` | FTC earnings disclosure rules require clear substantiation of typical player volume assumptions and visible earnings disclaimer. | **DISCLAIMER ADDED** (Pending owner assumption signoff) |
| **9** | Player Testimonials: Marcus T. ($1,200/mo), Jessica L., David P., Dustin "VegasSpins" V. ($4k/mo) | Home (`34:982`), Affiliates (`34:2079`) | `/`, `/affiliates` | Under FTC Endorsement Guides (16 CFR Part 255), testimonials must reflect genuine experiences of real users and substantiable typicality disclosures. | **UNREVIEWED** (Must obtain signed consent & proof) |
| **10** | Third-party game titles: *Juwa 2.0, Milky Ways, Orion Stars, Vegas Sweeps, Game Vault, Ultra Panda, VBlink, Golden Treasure, Fire Kirin* | Throughout catalogue (`34:1217`, `34:1639`) | `/games`, `/games/[slug]` | Third-party trademarks and game distribution rights must be legally licensed and authorized by respective software copyright holders. | **PENDING OWNER LICENSING** |
| **11** | *"Redeem Sweeps Coins for real cash prizes via Cash App, crypto, or bank transfer"* | Home (`34:934`), About (`85:194`), Free Spin (`34:1930`) | `/`, `/about`, `/free-spin` | Money transmission regulations, AML/OFAC sanctions compliance, FinCEN registration, and merchant processing approval required. | **GATED TO PHASE 9** |

---

## 2. Regulatory Checklist for Legal Counsel

- [ ] Provide approved **Official Sweepstakes Rules** with Alternative Method of Entry (AMOE / mail-in entry address).
- [ ] Provide approved **Terms of Service** and **Privacy Policy**.
- [ ] Confirm approved list of **Restricted States** (placed in `src/config/restricted-states.ts`).
- [ ] Confirm minimum eligibility age (18 vs 21 threshold).
- [ ] Review and approve **Responsible Gaming Policy** (`/responsible-play`).
- [ ] Review and approve **Game Fairness & RNG Certification** (`/game-fairness`, `/rng-certification`).
- [ ] Confirm legal operating entity name, registered office address, and contact details for `/contact`.
