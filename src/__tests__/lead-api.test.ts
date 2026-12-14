import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST } from '@/app/api/lead/route';

const URL_ = 'https://script.google.com/macros/s/TEST/exec';
const TOKEN_ = 'unit-test-token';
const PHONE = '+1 202 555 0123';
const NAME = 'Test Person';

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://99sweepstakes.com/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const fetchMock = vi.fn();
let info: ReturnType<typeof vi.spyOn>;
let error: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  info = vi.spyOn(console, 'info').mockImplementation(() => {});
  error = vi.spyOn(console, 'error').mockImplementation(() => {});
  delete process.env.LEADS_WEBHOOK_URL;
  delete process.env.LEADS_WEBHOOK_TOKEN;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function allLogs() {
  return [...info.mock.calls, ...error.mock.calls]
    .map((c: unknown[]) => c.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '))
    .join('\n');
}

function withWebhook() {
  process.env.LEADS_WEBHOOK_URL = URL_;
  process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
}

describe('/api/lead', () => {
  it('rejects invalid JSON', async () => {
    expect((await POST(req('not json'))).status).toBe(400);
  });

  it('rejects invalid leads with 400 and never forwards them', async () => {
    withWebhook();
    const bad = [
      { whatsapp: PHONE, game: 'juwa' }, // no name
      { name: 'A', whatsapp: PHONE },
      { name: NAME, whatsapp: '+10000000000' },
      { name: NAME, whatsapp: '202 555 0123' },
      { name: NAME, whatsapp: '+1 234 567 8901' },
      { name: NAME, whatsapp: PHONE, email: 'bad-email' },
      { name: NAME, whatsapp: PHONE, message: 'x'.repeat(501) },
      { name: NAME, whatsapp: PHONE, game: 'not-a-game' },
    ];
    for (const b of bad) {
      const res = await POST(req(b));
      expect(res.status, JSON.stringify(b)).toBe(400);
      expect(((await res.json()) as { ok: boolean }).ok).toBe(false);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('without webhook env vars it only logs (masked) and succeeds', async () => {
    const res = await POST(req({ name: NAME, whatsapp: PHONE, game: 'juwa' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(allLogs()).not.toContain('202 555 0123');
  });

  it('with only one env var set it does not call the webhook', async () => {
    process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    const res = await POST(req({ name: NAME, whatsapp: PHONE, game: 'juwa' }));
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forwards name, normalized phone, email, message, page, source and truncated ua', async () => {
    withWebhook();
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const res = await POST(
      req(
        {
          name: '  Test   Person ',
          whatsapp: PHONE,
          email: ' test@example.com ',
          message: ' Hello ',
          game: 'fire-kirin',
        },
        {
          referer: 'https://99sweepstakes.com/games/fire-kirin?utm=x',
          'user-agent': 'U'.repeat(300),
        },
      ),
    );
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(URL_);
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('follow');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe(
      'text/plain;charset=utf-8',
    );
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(init.body as string)).toEqual({
      token: TOKEN_,
      name: 'Test Person',
      phone: '+12025550123',
      email: 'test@example.com',
      message: 'Hello',
      game: 'fire-kirin',
      page: '/games/fire-kirin',
      source: 'website',
      ua: 'U'.repeat(200),
    });
    expect(allLogs()).not.toContain('202 555 0123');
    expect(allLogs()).not.toContain(TOKEN_);
  });

  it('still returns success when the webhook fails, logging no phone or token', async () => {
    withWebhook();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), { status: 200 }),
    );
    const body = { name: NAME, whatsapp: PHONE, game: 'juwa' };
    expect(await (await POST(req(body))).json()).toEqual({ ok: true });
    fetchMock.mockRejectedValueOnce(Object.assign(new Error('timeout'), { name: 'TimeoutError' }));
    expect(await (await POST(req(body))).json()).toEqual({ ok: true });
    expect(error).toHaveBeenCalledTimes(2);
    expect(allLogs()).not.toContain('202 555 0123');
    expect(allLogs()).not.toContain(TOKEN_);
  });
});
