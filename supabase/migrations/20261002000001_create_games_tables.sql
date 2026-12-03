-- 99sweepstakes.com - Games schema migration
-- Implements Phase 3 Tier A catalogue entities per docs/BUILD_GUIDE.md Section 10.1

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. games table
CREATE TABLE IF NOT EXISTS public.games (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    genre TEXT NOT NULL CHECK (genre IN ('Slots', 'Table', 'Table Games', 'Jackpot')),
    badge TEXT CHECK (badge IN ('HOT', 'NEW', 'FEATURED', 'POPULAR')),
    is_featured_spotlight BOOLEAN NOT NULL DEFAULT false,
    rtp_percent NUMERIC(4, 2) NOT NULL,
    rating NUMERIC(2, 1) NOT NULL DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
    provider TEXT NOT NULL DEFAULT 'Juwa Play Games',
    volatility TEXT NOT NULL DEFAULT 'Medium-High',
    max_win_ratio TEXT NOT NULL DEFAULT '15,000x stake',
    min_bet_sc NUMERIC(5, 2) NOT NULL DEFAULT 0.10,
    max_bet_sc NUMERIC(6, 2) NOT NULL DEFAULT 100.00,
    short_description TEXT NOT NULL,
    long_description_1 TEXT,
    long_description_2 TEXT,
    long_description_3 TEXT,
    cover_url TEXT,
    hero_art_url TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. game_features table
CREATE TABLE IF NOT EXISTS public.game_features (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. game_specs table
CREATE TABLE IF NOT EXISTS public.game_specs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. game_similar table
CREATE TABLE IF NOT EXISTS public.game_similar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    similar_game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (game_id, similar_game_id)
);

-- Row Level Security (RLS) - enabled with public read-only access for catalogue
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_similar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public games read access" ON public.games
    FOR SELECT USING (status = 'published');

CREATE POLICY "Public game features read access" ON public.game_features
    FOR SELECT USING (true);

CREATE POLICY "Public game specs read access" ON public.game_specs
    FOR SELECT USING (true);

CREATE POLICY "Public game similar read access" ON public.game_similar
    FOR SELECT USING (true);
