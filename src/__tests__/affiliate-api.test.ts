import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST } from '@/app/api/affiliate/route';

const URL_ = 'https://script.google.com/macros/s/TEST/exec';
const TOKEN_ = 'unit-test-token';

const VALID = {
  name: '  Test   Affiliate ',
  email: ' test@example.com ',
  channel: 'YouTube Creator',
  url: 'https://youtube.com/@test',
  page: '/affiliates',
  website: '',
};

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://99sweepstakes.com/api/affiliate', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  process.env.LEADS_WEBHOOK_URL = URL_;
  process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env.LEADS_WEBHOOK_URL;
  delete process.env.LEADS_WEBHOOK_TOKEN;
});

function upstream(body: unknown, status = 200) {
  fetchMock.mockResolvedValueOnce(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }),
  );
}

describe('POST /api/affiliate', () => {
  it('rejects invalid JSON with 400', async () => {
    expect((await POST(req('not json'))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects invalid applications with 400 and never forwards them', async () => {
    const bad = [
      {},
      { ...VALID, name: '' },
      { ...VALID, name: 'A' },
      { ...VALID, name: 'x'.repeat(81) },
      { ...VALID, email: '' },
      { ...VALID, email: 'not-an-email' },
      { ...VALID, email: 'a@b' },
      { ...VALID, url: '' },
      { ...VALID, url: 'javascript:alert(1)' },
      { ...VALID, url: 'not a url' },
      { ...VALID, channel: 'c'.repeat(81) },
      { ...VALID, name: 42 },
    ];
    for (const b of bad) {
      const res = await POST(req(b));
      expect(res.status, JSON.stringify(b)).toBe(400);
      expect(((await res.json()) as { ok: boolean }).ok).toBe(false);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('honeypot filled: returns 200 ok without forwarding', async () => {
    const res = await POST(req({ ...VALID, website: 'http://spam.example' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('missing webhook env vars: 503 with the affiliates@ fallback', async () => {
    for (const missing of ['LEADS_WEBHOOK_URL', 'LEADS_WEBHOOK_TOKEN', 'both']) {
      if (missing !== 'LEADS_WEBHOOK_TOKEN') delete process.env.LEADS_WEBHOOK_URL;
      if (missing !== 'LEADS_WEBHOOK_URL') delete process.env.LEADS_WEBHOOK_TOKEN;
      const res = await POST(req(VALID));
      expect(res.status).toBe(503);
      const json = (await res.json()) as { ok: boolean; error: string };
      expect(json.ok).toBe(false);
      expect(json.error).toContain('affiliates@99sweepstakes.com');
      process.env.LEADS_WEBHOOK_URL = URL_;
      process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forwards the trimmed application as type affiliate and returns 200 when emailed', async () => {
    upstream({ ok: true, type: 'affiliate', emailed: true });
    const res = await POST(req(VALID, { 'user-agent': 'U'.repeat(300) }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(URL_);
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('follow');
    expect(JSON.parse(init.body as string)).toEqual({
      token: TOKEN_,
      type: 'affiliate',
      name: 'Test Affiliate',
      email: 'test@example.com',
      channel: 'YouTube Creator',
      url: 'https://youtube.com/@test',
      page: '/affiliates',
      ua: 'U'.repeat(200),
    });
  });

  it('accepts an empty channel (optional in the form) and defaults page to /affiliates', async () => {
    upstream({ ok: true, type: 'affiliate', emailed: true });
    const res = await POST(
      req({ name: 'Test Affiliate', email: 't@example.com', url: 'https://x.com/t' }),
    );
    expect(res.status).toBe(200);
    const sent = JSON.parse((fetchMock.mock.calls[0] as [string, RequestInit])[1].body as string);
    expect(sent.channel).toBe('');
    expect(sent.page).toBe('/affiliates');
    expect(sent.ua).toBe('');
  });

  it('upstream not confirming the email: 502 with the affiliates@ fallback', async () => {
    const failures: Array<[unknown, number]> = [
      [{ ok: false, error: 'unauthorized' }, 200],
      [{ ok: true, type: 'affiliate', emailed: false }, 200],
      [{ ok: true }, 200], // old script without emailed flag
      ['<html>error</html>', 200],
      [{ ok: true, emailed: true }, 500],
    ];
    for (const [body, status] of failures) {
      upstream(body, status);
      const res = await POST(req(VALID));
      expect(res.status, JSON.stringify(body)).toBe(502);
      const json = (await res.json()) as { ok: boolean; error: string };
      expect(json.ok).toBe(false);
      expect(json.error).toContain('affiliates@99sweepstakes.com');
    }
    fetchMock.mockRejectedValueOnce(Object.assign(new Error('timeout'), { name: 'TimeoutError' }));
    expect((await POST(req(VALID))).status).toBe(502);
  });
});
