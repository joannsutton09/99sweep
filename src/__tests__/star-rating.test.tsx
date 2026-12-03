import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StarRating } from '@/components/ui/star-rating';

describe('StarRating Component', () => {
  it('renders correct accessibility label', () => {
    render(<StarRating rating={4} maxStars={5} />);
    expect(screen.getByLabelText('Rating: 4 out of 5 stars')).toBeInTheDocument();
  });

  it('renders numeric rating when showNumeric is true', () => {
    render(<StarRating rating={4.8} showNumeric />);
    expect(screen.getByText('4.8')).toBeInTheDocument();
  });
});
