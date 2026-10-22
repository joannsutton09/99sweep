import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion } from '@/components/ui/accordion';

const mockFaqs = [
  {
    id: 'q1',
    question: 'How do I create an account?',
    answer: 'Click Join and complete the registration form.',
  },
  {
    id: 'q2',
    question: 'How long do withdrawals take?',
    answer: 'Redemptions are processed by our 24/7 support team.',
  },
];

describe('Accordion Component', () => {
  it('renders all FAQ questions', () => {
    render(<Accordion items={mockFaqs} />);
    expect(screen.getByText('How do I create an account?')).toBeInTheDocument();
    expect(screen.getByText('How long do withdrawals take?')).toBeInTheDocument();
  });

  it('initially hides answers and reveals them on click', () => {
    render(<Accordion items={mockFaqs} />);
    expect(
      screen.queryByText('Click Join and complete the registration form.'),
    ).not.toBeInTheDocument();

    const trigger = screen.getByText('How do I create an account?');
    fireEvent.click(trigger);

    expect(screen.getByText('Click Join and complete the registration form.')).toBeInTheDocument();
  });
});
