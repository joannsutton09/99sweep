-- 99sweepstakes.com - Seed data for 12 games from Appendix B
-- Includes full verbatim copy for Juwa 2.0 (Figma 34:1639) and marked placeholders for others

INSERT INTO public.games (
    id, slug, title, genre, badge, is_featured_spotlight, rtp_percent, rating, provider, volatility, max_win_ratio, min_bet_sc, max_bet_sc,
    short_description, long_description_1, long_description_2, long_description_3, sort_order, status
) VALUES 
(
    '00000000-0000-0000-0000-000000000001',
    'juwa-2-0',
    'Juwa 2.0',
    'Slots',
    'HOT',
    true,
    98.40, -- Note: Catalogue shows 98.4% vs Detail shows 96.5% (flagged for PM)
    4.8,
    'Juwa Play Games',
    'Medium-High',
    '15,000x stake',
    0.10,
    100.00,
    'The premier sweepstakes legend. Take your spins underwater to explore rapid-fire gameplay, wallet transfer support, and automatic secure resets.',
    'Juwa 2.0 brings back the ultimate arcade-style sweepstakes game with completely overhauled mechanics and crisp modern graphics. Featuring optimized under-the-sea aesthetics, players will spin alongside animated marine life looking for hidden oyster multipliers and massive treasure chests. The game introduces a revamped bonus system that rewards consistent play with escalating multiplier tiers, making every session more rewarding than the last. Whether you''re a casual player or a high-stakes enthusiast, Juwa 2.0 adapts to your style with adjustable bet levels ranging from 0.10 to 100.00 Sweeps Coins per spin.',
    'With integrated wallet transfers, Juwa 2.0 makes game currency flow instantly between players and platform balances, leaving absolutely zero lag time during high jackpot volatility hours. The game engine runs on provably fair RNG technology certified by independent auditors, ensuring every spin outcome is completely transparent and verifiable. Players can track their complete spin history, review payout percentages in real time, and access detailed session analytics directly from the game interface.',
    'Juwa 2.0 supports multiple platforms including desktop browsers, Android, and iOS, with seamless cross-device synchronization so you never lose your progress. The underwater-themed soundtrack and ambient ocean effects create an immersive gaming atmosphere that sets Juwa apart from standard sweepstakes titles. New players receive a welcome bonus of 5 free Sweeps Coins and 500 Gold Coins upon their first deposit, giving everyone a head start on exploring the deep-sea treasure experience.',
    1,
    'published'
),
(
    '00000000-0000-0000-0000-000000000002',
    'milky-ways',
    'Milky Ways',
    'Slots',
    'NEW',
    false,
    97.80,
    4.7,
    'Cosmic Studios',
    'High',
    '10,000x stake',
    0.20,
    50.00,
    'Journey into absolute outer space with cosmic multipliers and galactic free spins.',
    'TODO(PM): content pending - Milky Ways detailed description paragraph 1.',
    'TODO(PM): content pending - Milky Ways detailed description paragraph 2.',
    'TODO(PM): content pending - Milky Ways detailed description paragraph 3.',
    2,
    'published'
),
(
    '00000000-0000-0000-0000-000000000003',
    'orion-stars',
    'Orion Stars',
    'Slots',
    NULL,
    false,
    98.10,
    4.9,
    'Orion Play',
    'Medium',
    '12,000x stake',
    0.10,
    100.00,
    'Become a glowing celestial star in instant crypto rewards and progressive payouts.',
    'TODO(PM): content pending - Orion Stars detailed description paragraph 1.',
    'TODO(PM): content pending - Orion Stars detailed description paragraph 2.',
    'TODO(PM): content pending - Orion Stars detailed description paragraph 3.',
    3,
    'published'
),
(
    '00000000-0000-0000-0000-000000000004',
    'vegas-sweeps',
    'Vegas Sweeps',
    'Slots',
    'HOT',
    false,
    96.90,
    4.6,
    'Vegas Engine',
    'High',
    '20,000x stake',
    0.25,
    100.00,
    'Vibrant high-stakes Las Vegas vibe straight to your digital wallet.',
    'TODO(PM): content pending - Vegas Sweeps detailed description paragraph 1.',
    'TODO(PM): content pending - Vegas Sweeps detailed description paragraph 2.',
    'TODO(PM): content pending - Vegas Sweeps detailed description paragraph 3.',
    4,
    'published'
),
(
    '00000000-0000-0000-0000-000000000005',
    'game-vault',
    'Game Vault',
    'Jackpot',
    'NEW',
    false,
    98.50,
    4.8,
    'Vault Systems',
    'High',
    '25,000x stake',
    0.10,
    150.00,
    'Unlock massive community jackpots with high volatility multipliers.',
    'TODO(PM): content pending - Game Vault detailed description paragraph 1.',
    'TODO(PM): content pending - Game Vault detailed description paragraph 2.',
    'TODO(PM): content pending - Game Vault detailed description paragraph 3.',
    5,
    'published'
),
(
    '00000000-0000-0000-0000-000000000006',
    'ultra-panda',
    'Ultra Panda',
    'Table',
    'FEATURED',
    false,
    97.50,
    4.7,
    'Panda Games',
    'Medium',
    '8,000x stake',
    0.50,
    50.00,
    'Classic arcade-style table adventure with rapid multipliers and bonuses.',
    'TODO(PM): content pending - Ultra Panda detailed description paragraph 1.',
    'TODO(PM): content pending - Ultra Panda detailed description paragraph 2.',
    'TODO(PM): content pending - Ultra Panda detailed description paragraph 3.',
    6,
    'published'
),
(
    '00000000-0000-0000-0000-000000000007',
    'vblink',
    'VBlink',
    'Slots',
    'HOT',
    false,
    96.40,
    4.5,
    'Blink Gaming',
    'Medium-High',
    '10,000x stake',
    0.10,
    100.00,
    'Flash-speed reels with dynamic wild triggers and instant coin drops.',
    'TODO(PM): content pending - VBlink detailed description paragraph 1.',
    'TODO(PM): content pending - VBlink detailed description paragraph 2.',
    'TODO(PM): content pending - VBlink detailed description paragraph 3.',
    7,
    'published'
),
(
    '00000000-0000-0000-0000-000000000008',
    'golden-treasure',
    'Golden Treasure',
    'Jackpot',
    'POPULAR',
    false,
    98.20,
    4.9,
    'Treasure Hunt Studios',
    'High',
    '18,500x stake',
    0.20,
    100.00,
    'Hunt for golden chests holding progressive jackpots up to $18,500.',
    'TODO(PM): content pending - Golden Treasure detailed description paragraph 1.',
    'TODO(PM): content pending - Golden Treasure detailed description paragraph 2.',
    'TODO(PM): content pending - Golden Treasure detailed description paragraph 3.',
    8,
    'published'
),
(
    '00000000-0000-0000-0000-000000000009',
    'fire-kirin',
    'Fire Kirin',
    'Table',
    NULL,
    false,
    97.10,
    4.8,
    'Kirin Interactive',
    'High',
    '12,000x stake',
    0.10,
    100.00,
    'Deep-sea and mythical creature battles delivering fast-paced multiplayer action.',
    'TODO(PM): content pending - Fire Kirin detailed description paragraph 1.',
    'TODO(PM): content pending - Fire Kirin detailed description paragraph 2.',
    'TODO(PM): content pending - Fire Kirin detailed description paragraph 3.',
    9,
    'published'
),
(
    '00000000-0000-0000-0000-000000000010',
    'panda-master',
    'Panda Master',
    'Slots',
    NULL,
    false,
    96.80,
    4.6,
    'Panda Games',
    'Medium',
    '10,000x stake',
    0.10,
    80.00,
    'Bamboo forest multiplier slots with cascading bonus reels.',
    'TODO(PM): content pending - Panda Master detailed description paragraph 1.',
    'TODO(PM): content pending - Panda Master detailed description paragraph 2.',
    'TODO(PM): content pending - Panda Master detailed description paragraph 3.',
    10,
    'published'
),
(
    '00000000-0000-0000-0000-000000000011',
    'cash-machine',
    'Cash Machine',
    'Slots',
    'NEW',
    false,
    95.90,
    4.5,
    'Retro Spin Works',
    'Medium-Low',
    '5,000x stake',
    0.10,
    50.00,
    'Classic one-arm bandit mechanics with instant cash line payouts.',
    'TODO(PM): content pending - Cash Machine detailed description paragraph 1.',
    'TODO(PM): content pending - Cash Machine detailed description paragraph 2.',
    'TODO(PM): content pending - Cash Machine detailed description paragraph 3.',
    11,
    'published'
),
(
    '00000000-0000-0000-0000-000000000012',
    'lucky-star',
    'Lucky Star',
    'Slots',
    NULL,
    false,
    96.50,
    4.7,
    'Star Gaming',
    'Medium',
    '10,000x stake',
    0.10,
    100.00,
    'Shining star multipliers and high frequency bonus spin triggers.',
    'TODO(PM): content pending - Lucky Star detailed description paragraph 1.',
    'TODO(PM): content pending - Lucky Star detailed description paragraph 2.',
    'TODO(PM): content pending - Lucky Star detailed description paragraph 3.',
    12,
    'published'
)
ON CONFLICT (slug) DO NOTHING;

-- Juwa 2.0 Features (Figma 34:1703)
INSERT INTO public.game_features (game_id, title, body, sort_order) VALUES
(
    '00000000-0000-0000-0000-000000000001',
    'Free Spins Bonus',
    'Unlock up to 25 free spins by landing 3 or more Scatter shells anywhere on the screen. During free spins, all wild multipliers are doubled, and re-triggers can extend your bonus round up to a maximum of 100 free spins. The free spin feature activates at any bet level, giving all players equal access to bonus rounds.',
    1
),
(
    '00000000-0000-0000-0000-000000000001',
    'Multiplier Wilds',
    'Wild starfish symbols can multiply your active payline rewards up to 10x. Stacked wilds appear on reels 2, 3, and 4 during both base game and bonus rounds. When multiple wilds land on the same payline, their multipliers combine for potentially massive payouts that can reach up to 500x your original stake.',
    2
),
(
    '00000000-0000-0000-0000-000000000001',
    'Progressive Jackpot',
    'A community pool jackpot that has historically paid up to $18,500.00 instantly. The progressive jackpot grows with every spin placed across all Juwa 2.0 players on the platform. Jackpot seeds reset at $1,000.00 after each hit, and the current jackpot amount is displayed in real time at the top of the game screen.',
    3
),
(
    '00000000-0000-0000-0000-000000000001',
    'Auto-Play Mode',
    'Sit back and let the oceanic rhythm spin for you automatically with custom caps. Set your preferred bet amount, number of auto-spins (up to 500), and optional stop conditions like loss limits or single win thresholds. Auto-play pauses automatically when a bonus round triggers so you never miss the action.',
    4
);

-- Juwa 2.0 Specs (Figma 34:1732)
INSERT INTO public.game_specs (game_id, label, value, sort_order) VALUES
('00000000-0000-0000-0000-000000000001', 'Provider', 'Juwa Play Games', 1),
('00000000-0000-0000-0000-000000000001', 'RTP', '96.5%', 2),
('00000000-0000-0000-0000-000000000001', 'Volatility', 'Medium-High', 3),
('00000000-0000-0000-0000-000000000001', 'Max Win Ratio', '15,000x stake', 4),
('00000000-0000-0000-0000-000000000001', 'Min Bet Equivalent', '0.10 Sweeps Coins', 5),
('00000000-0000-0000-0000-000000000001', 'Max Bet Equivalent', '100.00 Sweeps Coins', 6);

-- Juwa 2.0 Similar Games (Figma 34:1753)
INSERT INTO public.game_similar (game_id, similar_game_id, sort_order) VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 1), -- Milky Ways
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 2), -- Orion Stars
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 3), -- Vegas Sweeps
('00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000008', 4)  -- Golden Treasure
ON CONFLICT DO NOTHING;

-- Seed Legal Documents (Draft Shells)
INSERT INTO public.legal_documents (slug, title, version, effective_date, body_markdown, is_draft) VALUES
(
    'privacy',
    'Privacy Policy',
    '1.0',
    '2026-10-02',
    '## 1. Introduction & Scope\nThis Privacy Policy describes how 99sweepstakes collects and protects personal data.\n\n## 2. Information We Collect\nFull name, email address, date of birth, and telemetry for territory validation.',
    true
),
(
    'terms',
    'Terms of Service',
    '1.0',
    '2026-10-02',
    '## 1. Acceptance of Terms\nMust be aged 18+ and in an eligible US territory.\n\n## 2. Promotional Sweepstakes Model\nGold Coins for entertainment; Sweeps Coins for prize redemption eligibility with no purchase necessary.',
    true
),
(
    'responsible-play',
    'Responsible Play Policy',
    '1.0',
    '2026-10-02',
    '## 1. Our Commitment\nWe believe sweepstakes entertainment should remain safe and enjoyable for everyone.\n\n## 2. Player Protection Tools\nSelf-exclusion, session limits, and access to the National Problem Gambling Helpline (1-800-522-4700).',
    true
),
(
    'game-fairness',
    'Game Fairness & Integrity',
    '1.0',
    '2026-10-02',
    '## 1. Fair Play Guarantee\nAll games utilize provably fair random number generators.\n\n## 2. Payout Percentages\nTheoretical Return to Player (RTP) rates range from 96.0% to 98.5%.',
    true
),
(
    'rng-certification',
    'RNG Certification',
    '1.0',
    '2026-10-02',
    '## 1. Certification Standard\nOur gaming engines undergo independent statistical entropy testing.\n\n## 2. Ongoing Audits\nRegular test suites ensure non-predictability and unbiased card shuffles/reel outcomes.',
    true
),
(
    'sweepstakes-rules',
    'Official Sweepstakes Rules',
    '1.0',
    '2026-10-02',
    '## 1. No Purchase Necessary\nA purchase will not increase your chances of winning.\n\n## 2. Alternative Method of Entry (AMOE)\nComplimentary Sweeps Coins may be obtained by sending a handwritten mail-in request.',
    true
),
(
    'contact',
    'Contact & Support',
    '1.0',
    '2026-10-02',
    '## Support Desk\nEmail: support@99sweepstakes.com\nLive Chat: Available 24/7 for verified players.\nCorporate Inquiries: legal@99sweepstakes.com',
    true
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    body_markdown = EXCLUDED.body_markdown,
    updated_at = NOW();

