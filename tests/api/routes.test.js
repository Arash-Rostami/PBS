import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST as chatPOST } from '../../src/app/api/chat/route';
import { POST as proposalPOST } from '../../src/app/api/proposal/route';
import { POST as catalogPOST } from '../../src/app/api/catalog/route';
import { DatabaseService } from '../../src/services/DatabaseService';
import { POST as adminPOST } from '../../src/app/api/admin/route';
import { GET as systemInfoGET } from '../../src/app/api/system-info/route';

const jsonRequest = (url, body) =>
  new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

let caller = 0;
const rawRequest = (url, raw) =>
  new Request(url, { method: 'POST', headers: { 'x-forwarded-for': `10.1.0.${++caller}` }, body: raw });

beforeEach(() => {
  delete process.env.GEMINI_API_KEY;
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
});

describe('POST /api/chat', () => {
  it('rejects a missing message with 400', async () => {
    const res = await chatPOST(jsonRequest('http://localhost/api/chat', {}));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Message is required');
  });

  it('answers from the knowledge base without an API key', async () => {
    const res = await chatPOST(
      jsonRequest('http://localhost/api/chat', { message: 'tell me about BPM' })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.source).toBe('knowledge_base');
    expect(data.reply).toBeTruthy();
    expect(DatabaseService.list('chats')[0]).toMatchObject({ message: 'tell me about BPM', source: 'knowledge_base' });
  });

  it('routes keyword topics to matching knowledge-base answers', async () => {
    const cases = [
      ['ai', /هوش مصنوعی/],
      ['داشبورد BI میخوام', /هوش تجاری/],
      ['آدرس شما چیه؟', /آدرس/],
      ['سامانه سازمانی', /وب‌اپلیکیشن/],
      ['بهینه‌سازی فرآیند', /BPM/],
    ];
    for (const [message, pattern] of cases) {
      const res = await chatPOST(jsonRequest('http://localhost/api/chat', { message }));
      const data = await res.json();
      expect(data.source).toBe('knowledge_base');
      expect(data.reply).toMatch(pattern);
    }
  });

  it('sends the model only the last few cleaned history messages', async () => {
    Object.assign(process.env, { GEMINI_API_KEY: 'test-key', GEMINI_BASE_URL: 'https://ai.test/v1', GEMINI_MODEL: 'test-model' });
    const fetchMock = vi.fn(async () => Response.json({ choices: [{ message: { content: 'ok' } }] }));
    vi.stubGlobal('fetch', fetchMock);
    const history = [...Array(9)].map((_, i) => ({ role: i === 8 ? 'system' : 'assistant', content: `turn ${i} ${'x'.repeat(5000)}` }));
    await chatPOST(jsonRequest('http://localhost/api/chat', { message: 'hello', history }));
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body).messages.slice(1, -1);
    vi.unstubAllGlobals();
    delete process.env.GEMINI_BASE_URL;
    delete process.env.GEMINI_MODEL;
    expect(sent).toHaveLength(6);
    expect(sent[0].content.startsWith('turn 3')).toBe(true);
    expect(sent.at(-1).role).toBe('user');
    expect(sent.every((m) => m.content.length <= 4000)).toBe(true);
  });

  it('falls back to the welcome reply for unknown topics', async () => {
    const res = await chatPOST(
      jsonRequest('http://localhost/api/chat', { message: 'zzz-unknown-topic' })
    );
    const data = await res.json();
    expect(data.source).toBe('knowledge_base');
    expect(data.reply).toMatch(/خوش آمدید/);
  });
});

describe('POST /api/proposal', () => {
  const lead = { name: 'Arash', company: 'Persol', email: 'a@b.co', phone: '۰۹۱۲۳۴۵۶۷۸۹', service: 'porterra', details: 'hello there' };
  let ip = 0;
  const post = (body) => {
    const request = jsonRequest('http://localhost/api/proposal', body);
    request.headers.set('x-forwarded-for', `10.0.0.${++ip}`);
    return proposalPOST(request);
  };
  it('saves a normalised lead under its product', async () => {
    const res = await post(lead);
    const [saved] = DatabaseService.list('leads');
    expect((await res.json()).requestId).toBe(`PR-${saved.id}`);
    expect(saved).toMatchObject({ phone: '09123456789', product: 'porterra', service: null, form: 'proposal' });
  });

  it.each(['name', 'email', 'phone', 'company'])('rejects a lead with no %s and saves nothing', async (field) => {
    const before = DatabaseService.list('leads').length;
    const res = await post({ ...lead, [field]: '' });
    expect(res.status).toBe(400);
    expect(DatabaseService.list('leads')).toHaveLength(before);
  });

  it('keeps hostile text as plain data', async () => {
    await post({ ...lead, details: "x'); DROP TABLE leads;--" });
    expect(DatabaseService.list('leads')[0].details).toBe("x'); DROP TABLE leads;--");
  });

  it('limits repeated requests from one address', async () => {
    const send = () => proposalPOST(new Request('http://localhost/api/proposal', { method: 'POST', headers: { 'x-forwarded-for': '10.9.9.9' }, body: '{}' }));
    for (let i = 0; i < 5; i++) await send();
    expect((await send()).status).toBe(429);
  });
});

describe('POST /api/catalog', () => {
  it('returns the product catalogs', async () => {
    const res = await catalogPOST(jsonRequest('http://localhost/api/catalog', { email: 'a@b.co' }));
    expect(res.status).toBe(200);
    expect((await res.json()).catalogs.map((c) => c.id)).toEqual(['winterra', 'dataterra']);
    expect(DatabaseService.list('catalog_requests')[0].email).toBe('a@b.co');
  });

  it('accepts a mobile number alone and normalises it', async () => {
    const res = await catalogPOST(jsonRequest('http://localhost/api/catalog', { phone: '۰۹۱۲ ۳۴۵ ۶۷۸۹' }));
    expect(res.status).toBe(200);
    expect(DatabaseService.list('catalog_requests')[0]).toMatchObject({ phone: '09123456789', email: null });
  });

  it('records the chosen catalog and one phone format', async () => {
    await catalogPOST(jsonRequest('http://localhost/api/catalog', { phone: '+98 912 345 6789', product: 'winterra' }));
    expect(DatabaseService.list('catalog_requests')[0]).toMatchObject({ phone: '09123456789', product: 'winterra' });
  });

  it('rejects a bad value even when the other one is valid', async () => {
    const res = await catalogPOST(jsonRequest('http://localhost/api/catalog', { email: 'a@b.co', phone: '123' }));
    expect(res.status).toBe(400);
  });

  it('rejects a catalog request with no email', async () => {
    const res = await catalogPOST(jsonRequest('http://localhost/api/catalog', {}));
    expect(res.status).toBe(400);
  });
});

describe('POST /api/admin', () => {
  let ip = 0;
  const post = (key) => {
    const request = jsonRequest('http://localhost/api/admin', { key });
    request.headers.set('x-forwarded-for', `10.2.0.${++ip}`);
    return adminPOST(request);
  };
  afterEach(() => vi.unstubAllEnvs());

  it('is closed when no key is configured', async () => {
    vi.stubEnv('ADMIN_KEY', '');
    expect((await post('')).status).toBe(503);
  });

  it('returns no rows for a wrong or missing key', async () => {
    vi.stubEnv('ADMIN_KEY', 'correct-long-key');
    for (const key of ['wrong', '', undefined, ['correct-long-key']]) {
      const res = await post(key);
      expect(res.status).toBe(401);
      expect(await res.json()).not.toHaveProperty('tables');
    }
  });

  it('marks and deletes a record only with the key', async () => {
    vi.stubEnv('ADMIN_KEY', 'correct-long-key');
    DatabaseService.saveCatalogRequest({ email: 'z@b.co', phone: null });
    const { id } = DatabaseService.list('catalog_requests')[0];
    const act = (body) => {
      const request = jsonRequest('http://localhost/api/admin', body);
      request.headers.set('x-forwarded-for', `10.3.0.${++ip}`);
      return adminPOST(request);
    };
    const change = { table: 'catalog_requests', id };
    expect((await act({ key: 'wrong', action: 'delete', ...change })).status).toBe(401);
    await act({ key: 'correct-long-key', action: 'handle', handled: true, ...change });
    expect(DatabaseService.list('catalog_requests')[0]).toMatchObject({ id, handled: 1 });
    expect((await act({ key: 'correct-long-key', action: 'delete', table: 'sqlite_master', id })).status).toBe(400);
    await act({ key: 'correct-long-key', action: 'delete', ...change });
    expect(DatabaseService.list('catalog_requests').some((row) => row.id === id)).toBe(false);
  });

  it('marks and deletes several records at once, rejecting a bad list', async () => {
    vi.stubEnv('ADMIN_KEY', 'correct-long-key');
    for (const email of ['bulk1@b.co', 'bulk2@b.co']) DatabaseService.saveCatalogRequest({ email, phone: null });
    const ids = DatabaseService.list('catalog_requests').slice(0, 2).map((row) => row.id);
    const act = (body) => {
      const request = jsonRequest('http://localhost/api/admin', { key: 'correct-long-key', table: 'catalog_requests', ...body });
      request.headers.set('x-forwarded-for', `10.5.0.${++ip}`);
      return adminPOST(request);
    };
    for (const bad of [[], ['1 OR 1=1'], [1.5]]) expect((await act({ action: 'delete', ids: bad })).status).toBe(400);
    await act({ action: 'read', ids, read: true });
    expect(DatabaseService.list('catalog_requests').filter((row) => ids.includes(row.id)).map((row) => row.is_read)).toEqual([1, 1]);
    await act({ action: 'delete', ids });
    expect(DatabaseService.list('catalog_requests').some((row) => ids.includes(row.id))).toBe(false);
  });

  it('keeps a signed one-hour session and rejects a tampered or expired one', async () => {
    vi.stubEnv('ADMIN_KEY', 'correct-long-key');
    const cookie = (await post('correct-long-key')).headers.get('set-cookie');
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=strict/i);
    expect(cookie).not.toContain('correct-long-key');
    const resume = (value) => {
      const request = jsonRequest('http://localhost/api/admin', {});
      request.headers.set('x-forwarded-for', `10.4.0.${++ip}`);
      request.headers.set('cookie', value);
      return adminPOST(request);
    };
    const session = cookie.split(';')[0];
    expect((await resume(session)).status).toBe(200);
    expect((await resume(session.replace('=', '=9'))).status).toBe(401);
    const later = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 61 * 60 * 1000);
    expect((await resume(session)).status).toBe(401);
    later.mockRestore();
  });

  it('returns the three tables for the right key without echoing it', async () => {
    vi.stubEnv('ADMIN_KEY', 'correct-long-key');
    const res = await post('correct-long-key');
    const text = await res.text();
    expect(Object.keys(JSON.parse(text).tables)).toEqual(['leads', 'chats', 'catalog_requests']);
    expect(text).not.toContain('correct-long-key');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});

describe('adversarial: hostile direct requests', () => {
  const routes = {
    chat: { handler: chatPOST, url: 'http://localhost/api/chat' },
    proposal: { handler: proposalPOST, url: 'http://localhost/api/proposal' },
    catalog: { handler: catalogPOST, url: 'http://localhost/api/catalog' },
  };

  it.each(Object.entries(routes))('%s returns 400 (not 500) for a missing body', async (_name, { handler, url }) => {
    const res = await handler(rawRequest(url, ''));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Request body is required');
  });

  it.each(Object.entries(routes))('%s returns 400 for malformed JSON', async (_name, { handler, url }) => {
    const res = await handler(rawRequest(url, 'this is not json'));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Request body must be valid JSON');
  });

  it.each(Object.entries(routes))('%s returns 400 for an oversized body', async (_name, { handler, url }) => {
    const res = await handler(rawRequest(url, 'x'.repeat(100 * 1024 + 1)));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Request body is too large');
  });

  it.each(Object.entries(routes))('%s returns 400 for a JSON body that is not an object', async (_name, { handler, url }) => {
    for (const raw of ['null', '[]', '1']) {
      const res = await handler(rawRequest(url, raw));
      expect(res.status).toBe(400);
    }
  });

  it('chat does not read "ai" or "bi" inside other words', async () => {
    const res = await chatPOST(jsonRequest('http://localhost/api/chat', { message: 'email mobile' }));
    expect((await res.json()).reply).toMatch(/خوش آمدید/);
  });

  it('chat returns 400 for an oversized message before any AI call', async () => {
    const res = await chatPOST(
      jsonRequest('http://localhost/api/chat', { message: 'x'.repeat(4001) })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Message exceeds 4000 characters');
  });

  it('chat returns 400 for a non-string message', async () => {
    const res = await chatPOST(
      jsonRequest('http://localhost/api/chat', { message: { nested: 'object' } })
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Message is required');
  });

  it('chat returns 400 for a whitespace-only message', async () => {
    const res = await chatPOST(
      jsonRequest('http://localhost/api/chat', { message: '   ' })
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Message is required');
  });
});

describe('GET /api/system-info', () => {
  it('returns non-sensitive server telemetry', async () => {
    const res = await systemInfoGET(new Request('http://localhost:3000/api/system-info'));
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.server.platform).toBeTruthy();
    expect(data.server.arch).toBeTruthy();
    expect(data.server.nodeVersion).toMatch(/^v/);
    expect(data.server.cpuCount).toBeGreaterThan(0);
    expect(data.server.totalMemMb).toBeGreaterThan(0);
    expect(data.server.usedMemMb).toBeLessThanOrEqual(data.server.totalMemMb);
    expect(typeof data.server.uptimeSeconds).toBe('number');
    expect(data.server.host).toBe('localhost');
    expect(data.server.geo === null || typeof data.server.geo === 'object').toBe(true);
    expect(data.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
