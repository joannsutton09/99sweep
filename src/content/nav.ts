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
  { label: 'Free Spin', href: '/free-spin' },
  { label: 'About us', href: '/about' },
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
