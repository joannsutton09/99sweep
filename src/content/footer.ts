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
    '99Sweepstakes (99sweepstakes.com) is where you play popular sweepstakes games online, with one simple set of house rules, a 100% first deposit bonus and 24/7 support.',
  ageNotice:
    '18+ only. Play responsibly. No purchase necessary. Void where prohibited. Availability varies by state.',
  responsibleGamingBadge: 'RESPONSIBLE GAMING',
  columns: [
    {
      title: 'GAMES',
      links: [
        { label: 'Fire Kirin', href: '/games/fire-kirin' },
        { label: 'Juwa 2.0', href: '/games/juwa2' },
        { label: 'Orion Stars', href: '/games/orion-stars' },
        { label: 'Milky Way', href: '/games/milky-way' },
        { label: 'All Sweepstakes Games', href: '/games' },
        { label: 'Game Rules', href: '/rules' },
      ],
    },
    {
      title: 'HELP & GUIDES',
      links: [
        { label: 'Guides', href: '/guides' },
        { label: 'Blog', href: '/blog' },
        { label: 'Free Spin', href: '/free-spin' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'COMPANY',
      links: [
        { label: 'About 99Sweepstakes', href: '/about' },
        { label: 'Our Author', href: '/author/olivia-jane-parker' },
        { label: 'Affiliate', href: '/affiliates' },
      ],
    },
    {
      title: 'LEGAL',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Responsible Gaming', href: '/responsible-gaming' },
        { label: 'Game Fairness', href: '/game-fairness' },
        { label: 'RNG Certification', href: '/rng-certification' },
        { label: 'Impressum', href: '/impressum' },
      ],
    },
  ] as FooterColumn[],
  bottomBar: {
    copyright: '© 2026 99Sweepstakes. All rights reserved. Play responsibly.',
    links: [
      { label: 'Game Rules', href: '/rules' },
      { label: 'Responsible Gaming', href: '/responsible-gaming' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Impressum', href: '/impressum' },
    ],
  },
};
