import type { NextConfig } from 'next';

const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      process.env.NODE_ENV === 'production'
        ? "script-src 'self' 'unsafe-inline' https:"
        : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https: wss:",
      "frame-src 'self' https://vercel.live",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  images: { qualities: [75, 90], formats: ['image/avif', 'image/webp'] },
  poweredByHeader: false,
  reactStrictMode: true,
  // Default Next.js trailing-slash 308 is marked internal/priority and runs
  // before our 301s, so /games/ultra-panda/ was a 308+301 chain. Handle
  // slash stripping ourselves after the moved-URL redirects.
  skipTrailingSlashRedirect: true,
  async redirects() {
    const moved: Array<[string, string]> = [
      // Blog slugs cleaned up (dated/unverifiable wording)
      [
        '/blog/complete-guide-to-sweepstakes-casinos-2025',
        '/blog/complete-guide-to-sweepstakes-casinos',
      ],
      [
        '/blog/referral-program-tips-how-top-affiliates-earn-5k-month',
        '/blog/referral-program-tips-for-affiliates',
      ],
      // Renamed games: old slugs -> new-name slugs
      ['/games/v-blink', '/games/dragon-fury'],
      ['/games/ultra-panda', '/games/ultra-thunder'],
      ['/games/golden-treasure', '/games/royal-treasure'],
      ['/games/e-game', '/games/estar'],
      // Old game slugs -> current slugs
      ['/games/juwa-2-0', '/games/juwa2'],
      ['/games/juwa-2', '/games/juwa2'],
      ['/games/milky-ways', '/games/milky-way'],
      ['/games/vblink', '/games/dragon-fury'],
      ['/games/egame', '/games/estar'],
      ['/games/gameroom', '/games/game-room'],
      ['/games/firekirin', '/games/fire-kirin'],
      ['/games/ultrapanda', '/games/ultra-thunder'],
      ['/games/goldentreasure', '/games/royal-treasure'],
      // Games no longer offered
      ['/games/panda-master', '/games'],
      ['/games/lucky-star', '/games'],
      // Old live-site (pre-Vercel) URLs
      ['/affiliate', '/affiliates'],
      ['/support', '/contact'],
      ['/about-us', '/about'],
      ['/contact-us', '/contact'],
      ['/privacy-policy', '/privacy'],
      ['/terms-of-service', '/terms'],
      ['/register', '/signup'],
      ['/logout', '/login'],
      ['/profile', '/login'],
      ['/cashout', '/login'],
      ['/transactions', '/login'],
      // Renamed pages
      ['/responsible-play', '/responsible-gaming'],
      ['/game-rules', '/rules'],
      ['/reviews', '/'],
      // Press kit alias
      ['/press', '/media-kit'],
      ['/press-kit', '/media-kit'],
      // Old WordPress-style tag archives (spam/old backlinks) -> homepage
      ['/tag', '/'],
      ['/tag/:path*', '/'],
    ];
    return [
      // Force HTTPS on every edge IP (one Vercel IP served plain http with 200).
      {
        source: '/:path*',
        has: [{ type: 'header' as const, key: 'x-forwarded-proto', value: 'http' }],
        destination: 'https://99sweepstakes.com/:path*',
        permanent: true,
      },
      // The two vercel.app addresses serve this same build: send them to the real domain so
      // they never compete with 99sweepstakes.com in search results.
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: '(99sweepstakes|99sweepstakes-red)\\.vercel\\.app' }],
        destination: 'https://99sweepstakes.com/:path*',
        permanent: true,
      },
      ...moved.map(([source, destination]) => ({
        source,
        destination,
        statusCode: 301 as const,
      })),
      // After legacy 301s: strip trailing slashes in one 308 (same as Next default).
      // Moved sources already match an optional trailing slash in the routes
      // manifest, so /games/ultra-panda/ 301s straight to the new slug.
      {
        source: '/:path+/',
        destination: '/:path+',
        statusCode: 308 as const,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
