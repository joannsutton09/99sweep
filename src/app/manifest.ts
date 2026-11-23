import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '99Sweepstakes',
    short_name: '99Sweeps',
    description: '99Sweepstakes: play popular sweepstakes games online at 99sweepstakes.com.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0e0a1c',
    theme_color: '#0e0a1c',
    icons: [
      { src: '/brand/99-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/99-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
