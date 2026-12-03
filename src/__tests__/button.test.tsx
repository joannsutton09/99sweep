import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('renders with children text correctly', () => {
    render(<Button>Play Now</Button>);
    expect(screen.getByRole('button', { name: /play now/i })).toBeInTheDocument();
  });

  it('renders as a link when href is provided', () => {
    render(<Button href="/signup">Create Account</Button>);
    const link = screen.getByRole('link', { name: /create account/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/signup');
  });

  it('disables the button when disabled prop is true', () => {
    render(<Button disabled>Click Me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows loading indicator and disables button when isLoading is true', () => {
    render(<Button isLoading>Submitting</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByText(/submitting/i)).toBeInTheDocument();
  });
});
