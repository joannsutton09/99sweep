/**
 * 99sweepstakes.com - Navbar Configuration
 * Verbatim from Section 6.1 of docs/BUILD_GUIDE.md
 */

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Header = task doors only, highest-intent first (CRO audit, Dec 14 2026).
 * Home is the logo link. Free Spin, Blog, About, Affiliates, Author and the legal pages stay
 * crawlable in the grouped footer (src/content/footer.ts) and in body links, so nothing is orphaned.
 */
export const navLinks: NavItem[] = [
  { label: 'All Games', href: '/games' },
  { label: 'Game Rules', href: '/rules' },
  { label: 'Guides', href: '/guides' },
  { label: 'Help', href: '/contact' },
];

export const navAuthButtons = {
  signIn: {
    label: 'Sign In',
    href: '/login',
  },
  join: {
    label: 'Get a Login',
    href: '/games',
  },
};
