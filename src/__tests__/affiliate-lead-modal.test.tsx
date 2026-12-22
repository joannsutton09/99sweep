import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AffiliateLeadModal } from '@/components/affiliate/affiliate-lead-modal';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function fillAndSubmit() {
  render(<AffiliateLeadModal isOpen onClose={() => {}} />);
  const inputs = document.querySelectorAll('input');
  fireEvent.change(inputs[0], { target: { value: 'Test Affiliate' } }); // honeypot is last
  const name = screen.getByPlaceholderText('e.g. Alex Morgan');
  const email = screen.getByPlaceholderText('alex@example.com');
  const url = screen.getByPlaceholderText('https://twitch.tv/...');
  fireEvent.change(name, { target: { value: 'Test Affiliate' } });
  fireEvent.change(email, { target: { value: 'test@example.com' } });
  fireEvent.change(url, { target: { value: 'https://twitch.tv/test' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit Partner Application' }));
}

describe('AffiliateLeadModal', () => {
  it('posts to /api/affiliate and shows success only after the server confirms', async () => {
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolve = r)));
    fillAndSubmit();

    expect(await screen.findByRole('button', { name: 'Submitting Application...' })).toBeDisabled();
    expect(screen.queryByText('Application Received!')).toBeNull();

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/affiliate');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Test Affiliate',
      email: 'test@example.com',
      channel: '',
      url: 'https://twitch.tv/test',
      page: '/affiliates',
      website: '',
    });

    resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    expect(await screen.findByText('Application Received!')).toBeInTheDocument();
    expect(localStorage.getItem('99_affiliate_leads')).toBeNull();
  });

  it('stays on the form and shows the affiliates@ fallback when the server fails', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: false,
          error:
            'Could not send your application right now. Please email affiliates@99sweepstakes.com.',
        }),
        { status: 502 },
      ),
    );
    fillAndSubmit();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not send your application right now.');
    expect(alert.querySelector('a')).toHaveAttribute('href', 'mailto:affiliates@99sweepstakes.com');
    expect(screen.queryByText('Application Received!')).toBeNull();
    expect(screen.getByRole('button', { name: 'Submit Partner Application' })).toBeEnabled();
  });

  it('does not show success on a 200 without ok:true, or on a network error', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false }), { status: 200 }));
    fillAndSubmit();
    await screen.findByRole('alert');
    expect(screen.queryByText('Application Received!')).toBeNull();

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    fireEvent.click(screen.getByRole('button', { name: 'Submit Partner Application' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await screen.findByRole('alert');
    expect(screen.queryByText('Application Received!')).toBeNull();
  });

  it('has a hidden honeypot field', () => {
    render(<AffiliateLeadModal isOpen onClose={() => {}} />);
    const hp = document.querySelector('input[name="website"]')!;
    expect(hp).toHaveAttribute('tabindex', '-1');
    expect(hp).toHaveAttribute('autocomplete', 'off');
    expect(hp.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
