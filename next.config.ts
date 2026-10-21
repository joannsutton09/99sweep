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
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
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
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    const moved: Array<[string, string]> = [
      // Old game slugs -> current slugs (13-game catalogue)
      ['/games/juwa-2-0', '/games/juwa2'],
      ['/games/juwa-2', '/games/juwa2'],
      ['/games/milky-ways', '/games/milky-way'],
      ['/games/vblink', '/games/v-blink'],
      ['/games/egame', '/games/e-game'],
      ['/games/gameroom', '/games/game-room'],
      ['/games/firekirin', '/games/fire-kirin'],
      // Games no longer offered
      ['/games/panda-master', '/games'],
      ['/games/lucky-star', '/games'],
      // Renamed pages
      ['/responsible-play', '/responsible-gaming'],
      ['/game-rules', '/rules'],
      ['/reviews', '/'],
    ];
    return moved.map(([source, destination]) => ({
      source,
      destination,
      statusCode: 301 as const,
    }));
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
