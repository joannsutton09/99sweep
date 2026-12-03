/**
 * 99sweepstakes.com - Navbar Configuration
 * Verbatim from Section 6.1 of docs/BUILD_GUIDE.md
 */

export interface NavItem {
  label: string;
  href: string;
}

export const navLinks: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'All Games', href: '/games' },
  { label: 'Game Rules', href: '/rules' },
  { label: 'Free Spin', href: '/free-spin' },
  { label: 'Blog', href: '/blog' },
  { label: 'About 99Sweepstakes', href: '/about' },
  { label: 'Affiliates', href: '/affiliates' },
];

export const navAuthButtons = {
  signIn: {
    label: 'Sign In',
    href: '/login',
  },
  join: {
    label: 'Join',
    href: '/signup',
  },
};
