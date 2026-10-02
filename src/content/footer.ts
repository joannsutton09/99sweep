/**
 * 99sweepstakes.com - Footer Configuration
 * Verbatim from Section 6.2 of docs/BUILD_GUIDE.md
 */

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const footerContent = {
  description:
    'Your trusted premier community sweepstakes. Play premium titles, enjoy life-long tracking, and cash out instantly.',
  responsibleGamingBadge: 'RESPONSIBLE GAMING',
  columns: [
    {
      title: 'GAMES',
      links: [
        { label: 'Juwa 2.0', href: '/games/juwa-2-0' },
        { label: 'Milky Ways', href: '/games/milky-ways' },
        { label: 'Orion Stars', href: '/games/orion-stars' },
        { label: 'Vegas Sweeps', href: '/games/vegas-sweeps' },
        { label: 'VBlink', href: '/games/vblink' },
      ],
    },
    {
      title: 'COMPANY',
      links: [
        { label: 'Free Spin', href: '/free-spin' },
        { label: 'Affiliate', href: '/affiliates' },
        { label: 'Blog', href: '/blog' },
        { label: 'Player Reviews', href: '/reviews' },
        { label: 'Contact Support', href: '/contact' },
      ],
    },
    {
      title: 'LEGAL',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Responsible Play', href: '/responsible-play' },
        { label: 'Game Fairness', href: '/game-fairness' },
        { label: 'RNG Certification', href: '/rng-certification' },
      ],
    },
  ] as FooterColumn[],
  bottomBar: {
    copyright: '© 2026 99sweepstakes. All rights reserved. Play responsibly.',
    links: [
      { label: 'Free Spin', href: '/free-spin' },
      { label: 'Affiliate', href: '/affiliates' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
};
