'use client';

import React, { useState } from 'react';
import { Zap, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { SectionHeader } from '@/components/ui/section-header';
import { StatsTicker } from '@/components/ui/stat-pill';
import { StarRating } from '@/components/ui/star-rating';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { Accordion } from '@/components/ui/accordion';
import { StepCard } from '@/components/ui/step-card';
import { FeatureCard } from '@/components/ui/feature-card';
import { PromoCard } from '@/components/ui/promo-card';
import { TestimonialCard } from '@/components/ui/testimonial-card';
import { MetricCard } from '@/components/ui/metric-card';
import { CtaBanner } from '@/components/ui/cta-banner';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { SpecTable } from '@/components/ui/spec-table';
import { FeatureBullet } from '@/components/ui/feature-bullet';
import { Calculator } from '@/components/ui/calculator';
import { SpinWheel } from '@/components/ui/spin-wheel';
import { GameCard } from '@/components/game/game-card';
import { BlogCard } from '@/components/blog/blog-card';
import { FeaturedPostBanner } from '@/components/blog/featured-post-banner';
import { TextField } from '@/components/auth/text-field';
import { PasswordField } from '@/components/auth/password-field';
import { PasswordStrength } from '@/components/auth/password-strength';
import { DateField } from '@/components/auth/date-field';
import { Checkbox } from '@/components/auth/checkbox';
import { SocialAuthButton } from '@/components/auth/social-auth-button';
import { AuthDivider } from '@/components/auth/auth-divider';
import { AuthCard } from '@/components/auth/auth-card';
import { GlowBackground } from '@/components/ui/glow-background';
import { homeFaqs, affiliateFaqs } from '@/content/faqs';
import { statsTickerData } from '@/content/site';

export default function StyleguidePage() {
  const [searchValue, setSearchValue] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [passwordInput, setPasswordInput] = useState('Secret123!');
  const [dateInput, setDateInput] = useState('10 / 24 / 1995');
  const [checkedBox, setCheckedBox] = useState(true);

  const sampleGame = {
    slug: 'juwa-2-0',
    title: 'Juwa 2.0',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '96.5%',
    rating: 4.8,
    description:
      'The premier sweepstakes legend. Take your spins underwater to explore rapid-fire gameplay.',
  };

  const samplePost = {
    slug: 'guide-to-sweepstakes-2025',
    title: 'The Complete Guide to Sweepstakes Casinos in 2025',
    excerpt:
      'Learn how professional players manage their balances, utilize promotions, and maximize coin potential.',
    category: 'STRATEGY',
    author: '99sweepstakes Team',
    date: 'Sep 5, 2025',
    readMinutes: 10,
  };

  const sampleSpecs = [
    { label: 'Provider', value: 'Juwa Play Games' },
    { label: 'RTP', value: '96.5%' },
    { label: 'Volatility', value: 'Medium-High' },
    { label: 'Max Win Ratio', value: '15,000x stake' },
  ];

  return (
    <div className="relative min-h-screen bg-[var(--bg-base)] px-4 py-16 text-[var(--text-body)] sm:px-8">
      <GlowBackground variant="subtle" />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Header with Breadcrumbs */}
        <div className="mb-12 border-b border-[var(--border)] pb-8">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Styleguide', href: '/styleguide' },
            ]}
          />
          <Pill tint="purple">Design System v1.0</Pill>
          <h1 className="mt-3 font-['Outfit'] text-4xl font-black text-white sm:text-5xl">
            99sweepstakes Component Styleguide
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Reference catalog of all Figma-derived tokens and Section 9.1 components.
          </p>
        </div>

        {/* 1. Logos */}
        <section className="mb-16">
          <SectionHeader
            title="1. Brand Logo"
            subtitle="Vector shield and typography across 36px, 40px, and 48px sizes"
            align="left"
          />
          <div className="flex flex-wrap items-center gap-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <Logo size={48} showWordmark={true} />
            <Logo size={40} showWordmark={true} />
            <Logo size={36} showWordmark={true} />
            <Logo size={40} showWordmark={false} />
          </div>
        </section>

        {/* 2. GlassCard Radii & Surfaces */}
        <section className="mb-16">
          <SectionHeader
            title="2. Glass Cards & Surfaces"
            subtitle="Surface translucency, borders, and radii (r16, r20, r24, r32)"
            align="left"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <GlassCard radius={16} className="p-6 text-center">
              <span className="font-bold text-white">Radius 16px</span>
            </GlassCard>
            <GlassCard radius={20} className="p-6 text-center">
              <span className="font-bold text-white">Radius 20px</span>
            </GlassCard>
            <GlassCard radius={24} borderStrong className="p-6 text-center">
              <span className="font-bold text-white">Radius 24px (Strong)</span>
            </GlassCard>
            <GlassCard radius={32} isSolid className="p-6 text-center">
              <span className="font-bold text-white">Radius 32px (Solid)</span>
            </GlassCard>
          </div>
        </section>

        {/* 3. Buttons */}
        <section className="mb-16">
          <SectionHeader
            title="3. Buttons"
            subtitle="All 8 variants with hover, loading, and disabled interaction states"
            align="left"
          />
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <Button variant="primary-gradient" size="lg">
              Start Playing Free
            </Button>
            <Button variant="primary-solid" size="md">
              Join Now
            </Button>
            <Button variant="secondary-outline" size="md">
              How It Works
            </Button>
            <Button variant="ghost" size="md">
              Sign In
            </Button>
            <Button variant="success-green" size="md">
              Apply Now to Earn
            </Button>
            <Button variant="white" size="md">
              Create Free Account
            </Button>
            <Button variant="primary-solid" size="md" isLoading>
              Loading
            </Button>
            <Button variant="primary-solid" size="md" disabled>
              Disabled
            </Button>
          </div>
        </section>

        {/* 4. Pills & Badges */}
        <section className="mb-16">
          <SectionHeader
            title="4. Pills & Badges"
            subtitle="Color-coded status indicators, category tags, and promotional labels"
            align="left"
          />
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <Pill tint="purple">Hot Releases</Pill>
            <Pill tint="amber">Daily Win Opportunity</Pill>
            <Pill tint="green" hasDot>
              50,000+ players online
            </Pill>
            <Badge type="hot" />
            <Badge type="hot-spotlight" />
            <Badge type="new" />
            <Badge type="featured" />
            <Badge type="popular" />
            <Badge type="rng-verified" />
            <Badge type="mega-jackpot" />
            <Badge type="promo-purple" />
            <Badge type="promo-amber" />
            <Badge type="promo-green" />
          </div>
        </section>

        {/* 5. Stats Ticker */}
        <section className="mb-16">
          <SectionHeader
            title="5. Live Stats Ticker"
            subtitle="Desktop ticker showcasing live platform metrics"
            align="left"
          />
          <StatsTicker stats={statsTickerData} />
        </section>

        {/* 6. Filter Tabs & Search */}
        <section className="mb-16">
          <SectionHeader
            title="6. Filters & Search"
            subtitle="Segmented filter pills and debounced search input"
            align="left"
          />
          <div className="flex flex-col gap-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <FilterTabs
                tabs={['All', 'Slots', 'Table', 'Jackpot', 'New']}
                activeTab={activeTab}
                onChange={setActiveTab}
              />
              <SearchInput value={searchValue} onChange={setSearchValue} className="w-72" />
            </div>
          </div>
        </section>

        {/* 7. Star Ratings */}
        <section className="mb-16">
          <SectionHeader
            title="7. Star Rating"
            subtitle="Accessible rating component with amber fills"
            align="left"
          />
          <div className="flex items-center gap-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <StarRating rating={5} showNumeric />
            <StarRating rating={4} showNumeric />
            <StarRating rating={3.5} showNumeric />
            <StarRating rating={1} showNumeric />
          </div>
        </section>

        {/* 8. Game Cards */}
        <section className="mb-16">
          <SectionHeader
            title="8. Game Cards"
            subtitle="Catalogue, spotlight, and mini sidebar card variants"
            align="left"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <GameCard game={sampleGame} variant="catalogue" />
            <GameCard
              game={{ ...sampleGame, title: 'Milky Ways', badge: 'NEW' }}
              variant="catalogue"
            />
            <GameCard
              game={{ ...sampleGame, title: 'Orion Stars', badge: 'FEATURED' }}
              variant="catalogue"
            />
            <GameCard
              game={{ ...sampleGame, title: 'Vegas Sweeps', badge: 'POPULAR' }}
              variant="catalogue"
            />
          </div>
          <div className="mt-8">
            <h3 className="mb-4 font-['Outfit'] text-xl font-bold text-white">Spotlight Variant</h3>
            <GameCard game={sampleGame} variant="spotlight" className="max-w-2xl" />
          </div>
          <div className="mt-8">
            <h3 className="mb-4 font-['Outfit'] text-xl font-bold text-white">
              Mini Sidebar Cards
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <GameCard game={sampleGame} variant="mini" />
              <GameCard game={{ ...sampleGame, title: 'Orion Stars' }} variant="mini" />
              <GameCard game={{ ...sampleGame, title: 'Milky Ways' }} variant="mini" />
            </div>
          </div>
        </section>

        {/* 9. Steps, Features & Bullets */}
        <section className="mb-16">
          <SectionHeader
            title="9. Steps, Features & Bullets"
            subtitle="Onboarding steps, trust cards, and feature checklist items"
            align="left"
          />
          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard step="01" title="Create Account" description="Sign up in seconds." isSolid />
            <StepCard step="02" title="Claim Free Coins" description="Get welcome bonus." isSolid />
            <StepCard step="03" title="Play Games" description="Spin 60+ top titles." isSolid />
            <StepCard step="04" title="Cash Out" description="Instant payouts." isSolid />
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="Instant Payouts"
              description="Cash out in under 60 seconds directly via crypto or your favorite Cash App."
              iconVariant="purple"
            />
            <FeatureCard
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Provably Fair"
              description="Our transparent RNG algorithms are independently audited. Absolute trust."
              iconVariant="green"
            />
            <PromoCard
              badgeType="promo-green"
              title="Weekend Special"
              description="Unlock 2x Sweeps Coins multipliers on all slots played between Friday & Sunday."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6 sm:grid-cols-2">
            <FeatureBullet
              title="Free Spins Bonus"
              description="Unlock up to 25 free spins by landing 3 or more Scatter shells."
            />
            <FeatureBullet
              title="Multiplier Wilds"
              description="Wild starfish symbols can multiply payline rewards up to 10x."
            />
          </div>
        </section>

        {/* 10. Spec Table */}
        <section className="mb-16">
          <SectionHeader
            title="10. Specifications Table"
            subtitle="Technical game attributes displayed in clean key-value rows"
            align="left"
          />
          <SpecTable specs={sampleSpecs} />
        </section>

        {/* 11. Metrics & Testimonials */}
        <section className="mb-16">
          <SectionHeader
            title="11. Metrics & Testimonials"
            subtitle="Social proof elements, player quotes, and referral metric cards"
            align="left"
          />
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <MetricCard value="5%" label="Commission Rate" icon="percent" />
            <MetricCard value="Instant" label="Payout Speed" icon="zap" />
            <MetricCard value="Unlimited" label="Earning Potential" icon="infinity" />
            <MetricCard value="24/7" label="Support Available" icon="headset" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <TestimonialCard
              quote="Finally a platform that actually pays out. Automated withdrawal makes it incredibly seamless!"
              author="Marcus T."
              role="Player since 2023"
            />
            <TestimonialCard
              quote="The support team helped me set up my Cash App in minutes. Highly recommend to everyone."
              author="Jessica L."
              role="Verified Winner"
              isHighlighted
            />
            <TestimonialCard
              quote="Been playing for 3 months and never had an issue. Unparalleled game selection."
              author="David P."
              role="Pro Member"
            />
          </div>
        </section>

        {/* 12. Interactive Calculator & Spin Wheel */}
        <section className="mb-16">
          <SectionHeader
            title="12. Interactive Calculators & Free Spin Wheel"
            subtitle="Real-time commission math and interactive promotional wheel"
            align="left"
          />
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            <Calculator />
            <div className="flex flex-col items-center rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-8">
              <h3 className="mb-6 font-['Outfit'] text-xl font-bold text-white">
                Daily Free Spin Wheel
              </h3>
              <SpinWheel />
            </div>
          </div>
        </section>

        {/* 13. Accordion FAQs */}
        <section className="mb-16">
          <SectionHeader
            title="13. FAQ Accordions"
            subtitle="Collapsible 88px rows in list and 2-column grid configurations"
            align="left"
          />
          <div className="flex flex-col gap-8">
            <div>
              <h4 className="mb-4 font-['Outfit'] text-lg font-bold text-white">List Layout</h4>
              <Accordion items={homeFaqs.slice(0, 3)} layout="list" />
            </div>
            <div>
              <h4 className="mb-4 font-['Outfit'] text-lg font-bold text-white">
                2-Column Grid Layout
              </h4>
              <Accordion items={affiliateFaqs} layout="grid" />
            </div>
          </div>
        </section>

        {/* 14. Blog & Promos */}
        <section className="mb-16">
          <SectionHeader
            title="14. Blog Cards & Featured Banner"
            subtitle="Editorial news, strategy guides, and responsive article cards"
            align="left"
          />
          <FeaturedPostBanner post={samplePost} className="mb-8" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <BlogCard post={samplePost} />
            <BlogCard post={{ ...samplePost, title: 'New Game Alert: Fire Kirin Live' }} />
            <BlogCard post={{ ...samplePost, title: 'How Cash App Withdrawals Work' }} />
          </div>
        </section>

        {/* 15. Auth Primitives */}
        <section className="mb-16">
          <SectionHeader
            title="15. Auth Form Primitives"
            subtitle="Input fields, masked DOB, password meter, and social login buttons"
            align="left"
          />
          <AuthCard title="Form Elements Test" subtitle="Reviewing interactive states">
            <div className="flex flex-col gap-4">
              <TextField label="Email Address" placeholder="name@example.com" />
              <PasswordField
                label="Password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                showForgotPassword
              />
              <PasswordStrength password={passwordInput} />
              <DateField label="Date of Birth" value={dateInput} onChange={setDateInput} />
              <Checkbox
                checked={checkedBox}
                onChange={setCheckedBox}
                label="I agree to the Terms of Service and Privacy Policy"
              />
              <Button variant="primary-gradient" size="md" className="mt-2 w-full">
                Submit Test Form
              </Button>
              <AuthDivider />
              <div className="flex justify-center gap-4">
                <SocialAuthButton provider="google" />
                <SocialAuthButton provider="apple" />
                <SocialAuthButton provider="facebook" />
              </div>
            </div>
          </AuthCard>
        </section>

        {/* 16. CTA Banner */}
        <section className="mb-16">
          <SectionHeader
            title="16. Final CTA Banner"
            subtitle="High-conversion bottom banner with gradient backdrop"
            align="left"
          />
          <CtaBanner />
        </section>

        {/* 17. Pagination Controls */}
        <section className="mb-16">
          <SectionHeader
            title="17. Pagination"
            subtitle="Numbered pagination and blog next variants"
            align="left"
          />
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-card-solid)] p-6">
            <Pagination currentPage={currentPage} totalPages={8} onPageChange={setCurrentPage} />
            <Pagination
              currentPage={currentPage}
              totalPages={5}
              variant="with-next-label"
              onPageChange={setCurrentPage}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
