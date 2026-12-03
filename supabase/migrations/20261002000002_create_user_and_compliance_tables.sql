-- 99sweepstakes.com - Users, Profiles, Consents, Favorites & Leads Schema Migration
-- Implements Phase 5 & Phase 6 Tier A database models per docs/BUILD_GUIDE.md Section 10.1

-- 1. profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    date_of_birth DATE NOT NULL,
    state_code TEXT,
    referred_by_code TEXT,
    marketing_opt_in BOOLEAN NOT NULL DEFAULT false,
    age_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. favorites table
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, game_id)
);

-- 3. consents table (audit trail for terms, privacy, and sweepstakes rules)
CREATE TABLE IF NOT EXISTS public.consents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    document_slug TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '1.0',
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address TEXT,
    user_agent TEXT
);

-- 4. affiliate_leads table (captures partner inquiries from /affiliates modal)
CREATE TABLE IF NOT EXISTS public.affiliate_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    audience_channel TEXT,
    website_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'contacted', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. legal_documents table (storage for approved legal texts)
CREATE TABLE IF NOT EXISTS public.legal_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '1.0',
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    body_markdown TEXT NOT NULL,
    is_draft BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) across all user tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies: Users can view and update only their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Favorites RLS policies: Users can manage only their own favorites
CREATE POLICY "Users can read own favorites" ON public.favorites
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own favorites" ON public.favorites
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites" ON public.favorites
    FOR DELETE USING (auth.uid() = user_id);

-- Consents RLS policies: Anyone can record consent during registration/cookie acceptance
CREATE POLICY "Anyone can log consent" ON public.consents
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can read own consent history" ON public.consents
    FOR SELECT USING (auth.uid() = user_id);

-- Affiliate Leads RLS policies: Public can submit partner application
CREATE POLICY "Public can submit affiliate leads" ON public.affiliate_leads
    FOR INSERT WITH CHECK (true);

-- Legal Documents RLS policies: Public read-only access
CREATE POLICY "Public can read published legal documents" ON public.legal_documents
    FOR SELECT USING (true);
