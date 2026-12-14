import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST } from '@/app/api/lead/route';

const URL_ = 'https://script.google.com/macros/s/TEST/exec';
const TOKEN_ = 'unit-test-token';
const PHONE = '+1 555 123 4567';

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

describe('/api/lead', () => {
  it('rejects invalid JSON and invalid numbers', async () => {
    expect((await POST(req('not json'))).status).toBe(400);
    expect((await POST(req({ whatsapp: 'abc' }))).status).toBe(400);
    expect((await POST(req({ whatsapp: PHONE, game: 'not-a-game' }))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('without webhook env vars it only logs (masked) and succeeds', async () => {
    const res = await POST(req({ whatsapp: PHONE, game: 'juwa' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(allLogs()).not.toContain('555 123 4567');
    expect(allLogs()).not.toContain('5551234567');
  });

  it('with only one env var set it does not call the webhook', async () => {
    process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    const res = await POST(req({ whatsapp: PHONE, game: 'juwa' }));
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forwards the lead with token, page, source and truncated ua', async () => {
    process.env.LEADS_WEBHOOK_URL = URL_;
    process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const res = await POST(
      req(
        { whatsapp: PHONE, game: 'fire-kirin' },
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
      phone: PHONE,
      game: 'fire-kirin',
      page: '/games/fire-kirin',
      source: 'website',
      ua: 'U'.repeat(200),
    });
    expect(allLogs()).not.toContain(PHONE);
    expect(allLogs()).not.toContain(TOKEN_);
  });

  it('still returns success when the webhook reports failure, logging no phone or token', async () => {
    process.env.LEADS_WEBHOOK_URL = URL_;
    process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), { status: 200 }),
    );
    const res = await POST(req({ whatsapp: PHONE, game: 'juwa' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(error).toHaveBeenCalled();
    expect(allLogs()).not.toContain(PHONE);
    expect(allLogs()).not.toContain(TOKEN_);
  });

  it('still returns success when the webhook returns HTML or throws/times out', async () => {
    process.env.LEADS_WEBHOOK_URL = URL_;
    process.env.LEADS_WEBHOOK_TOKEN = TOKEN_;
    fetchMock.mockResolvedValueOnce(new Response('<html>Sign in</html>', { status: 200 }));
    expect(await (await POST(req({ whatsapp: PHONE }))).json()).toEqual({ ok: true });
    fetchMock.mockRejectedValueOnce(Object.assign(new Error('timeout'), { name: 'TimeoutError' }));
    expect(await (await POST(req({ whatsapp: PHONE }))).json()).toEqual({ ok: true });
    expect(error).toHaveBeenCalledTimes(2);
    expect(allLogs()).not.toContain(PHONE);
    expect(allLogs()).not.toContain(TOKEN_);
  });
});
