-- 99sweepstakes.com - Seed data for all 13 active games (synced with src/content/games-data.ts)
-- Plus initial legal_documents rows for Tier A compliance.

INSERT INTO public.games (
    slug, title, genre, badge, is_featured_spotlight, rtp_percent, rating, provider, volatility, max_win_ratio, min_bet_sc, max_bet_sc,
    short_description, cover_url, sort_order, status
) VALUES
('ultra-thunder', 'Ultra Thunder', 'Slots', 'FEATURED', false, 97.50, 4.8, 'Ultra Play', 'Medium-High', '15,000x stake', 0.10, 100.00, 'Lightning-fast sweepstakes slots and arcade fish tables (formerly Ultra Panda).', '/games/tiles/ultra-thunder.webp', 1, 'published'),
('vegas-sweeps', 'Vegas Sweeps', 'Slots', 'HOT', false, 96.90, 4.6, 'Vegas Engine', 'High', '20,000x stake', 0.25, 100.00, 'Vibrant high-stakes Las Vegas vibe straight to your digital wallet.', '/games/tiles/vegas-sweeps.webp', 2, 'published'),
('orion-stars', 'Orion Stars', 'Slots', NULL, false, 98.10, 4.9, 'Orion Play', 'Medium', '12,000x stake', 0.10, 100.00, 'Become a glowing celestial star with fish games, slots, and progressive payouts.', '/games/tiles/orion-stars.webp', 3, 'published'),
('milky-way', 'Milky Way', 'Slots', 'NEW', false, 97.80, 4.7, 'Cosmic Studios', 'High', '10,000x stake', 0.20, 50.00, 'Journey into outer space with cosmic multipliers and galactic free spins.', '/games/tiles/milky-way.webp', 4, 'published'),
('game-vault', 'Game Vault', 'Jackpot', 'NEW', false, 98.50, 4.8, 'Vault Systems', 'High', '25,000x stake', 0.10, 150.00, 'Unlock massive community jackpots with high-volatility multipliers.', '/games/tiles/game-vault.webp', 5, 'published'),
('game-room', 'Game Room', 'Slots', 'POPULAR', false, 97.20, 4.7, 'Game Room Studios', 'Medium', '10,000x stake', 0.10, 100.00, 'Classic arcade sweepstakes room with slots and multiplayer fish tables.', '/games/tiles/game-room.webp', 6, 'published'),
('juwa', 'Juwa', 'Slots', 'POPULAR', false, 97.90, 4.8, 'Juwa Play Games', 'Medium-High', '15,000x stake', 0.10, 100.00, 'Original Juwa 777 sweepstakes arcade and slot collection.', '/games/tiles/juwa.webp', 7, 'published'),
('juwa2', 'Juwa 2.0', 'Slots', 'HOT', true, 98.40, 4.9, 'Juwa Play Games', 'Medium-High', '15,000x stake', 0.10, 100.00, 'Next-generation Juwa 2.0 with upgraded underwater graphics and rapid-fire gameplay.', '/games/tiles/juwa2.webp', 8, 'published'),
('dragon-fury', 'Dragon Fury', 'Slots', 'HOT', false, 97.40, 4.7, 'Dragon Studios', 'High', '18,000x stake', 0.10, 100.00, 'Action-packed sweepstakes slots and fish tables (formerly VBlink 777).', '/games/tiles/dragon-fury.webp', 9, 'published'),
('royal-treasure', 'Royal Treasure', 'Jackpot', 'FEATURED', false, 97.60, 4.6, 'Royal Play', 'Medium-High', '12,000x stake', 0.10, 100.00, 'Treasure-hunt sweepstakes slots and bonus rounds (formerly Golden Treasure).', '/games/tiles/royal-treasure.webp', 10, 'published'),
('estar', 'Estar', 'Slots', 'NEW', false, 97.10, 4.6, 'Estar Gaming', 'Medium', '10,000x stake', 0.10, 100.00, 'Modern arcade sweepstakes slots and fish games (formerly E-Game).', '/games/tiles/estar.webp', 11, 'published'),
('cash-machine', 'Cash Machine', 'Slots', NULL, false, 96.80, 4.5, 'Classic Reels', 'Medium', '8,000x stake', 0.10, 50.00, 'Classic reel-style sweepstakes slots and instant arcade action.', '/games/tiles/cash-machine.webp', 12, 'published'),
('fire-kirin', 'Fire Kirin', 'Jackpot', 'HOT', false, 98.20, 4.9, 'Fire Kirin Play', 'High', '20,000x stake', 0.10, 100.00, 'Iconic arcade fish table and sweepstakes slot platform.', '/games/tiles/fire-kirin.webp', 13, 'published')
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    cover_url = EXCLUDED.cover_url,
    sort_order = EXCLUDED.sort_order,
    status = EXCLUDED.status,
    updated_at = NOW();

-- Seed initial legal document shells (marked is_draft = true until counsel sign-off)
INSERT INTO public.legal_documents (slug, title, version, body_markdown, is_draft) VALUES
('privacy', 'Privacy Policy', '1.0', 'Draft Privacy Policy — pending legal counsel review.', true),
('terms', 'Terms of Service', '1.0', 'Draft Terms of Service — pending legal counsel review.', true),
('sweepstakes-rules', 'Official Sweepstakes Rules', '1.0', 'Draft Official Sweepstakes Rules (No Purchase Necessary, 18+) — pending legal counsel review.', true),
('responsible-gaming', 'Responsible Gaming Policy', '1.0', 'Draft Responsible Gaming Policy — pending legal counsel review.', true),
('game-fairness', 'Game Fairness', '1.0', 'Draft Game Fairness Statement — pending legal counsel review.', true),
('rng-certification', 'RNG Certification', '1.0', 'Draft RNG Certification Overview — pending legal counsel review.', true)
ON CONFLICT (slug) DO NOTHING;
