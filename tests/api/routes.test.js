import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { POST as chatPOST } from '../../src/app/api/chat/route';
import { POST as proposalPOST } from '../../src/app/api/proposal/route';
import { POST as catalogPOST } from '../../src/app/api/catalog/route';
import { GET as systemInfoGET } from '../../src/app/api/system-info/route';

const jsonRequest = (url, body) =>
  new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

const rawRequest = (url, raw) => new Request(url, { method: 'POST', body: raw });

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
  it('registers a proposal request with a request id', async () => {
    const res = await proposalPOST(
      jsonRequest('http://localhost/api/proposal', {
        name: 'Arash',
        company: 'Persol',
        email: 'a@b.c',
        phone: '021',
        service: 'ai',
        details: 'test',
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.requestId).toMatch(/^PR-2026-\d{4}$/);
  });

  it('rejects a proposal with no name or email', async () => {
    const missingName = await proposalPOST(jsonRequest('http://localhost/api/proposal', { email: 'a@b.c' }));
    expect(missingName.status).toBe(400);
    expect((await missingName.json()).error).toBe('Name is required');

    const missingEmail = await proposalPOST(jsonRequest('http://localhost/api/proposal', { name: 'Arash' }));
    expect(missingEmail.status).toBe(400);
    expect((await missingEmail.json()).error).toBe('Email is required');
  });
});

describe('POST /api/catalog', () => {
  it('confirms catalog download', async () => {
    const res = await catalogPOST(
      jsonRequest('http://localhost/api/catalog', { email: 'a@b.c' })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.catalogUrl).toBe('#');
  });

  it('rejects a catalog request with no email', async () => {
    const res = await catalogPOST(jsonRequest('http://localhost/api/catalog', {}));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Email is required');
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

  it('chat returns 400 for an oversized message before any Gemini call', async () => {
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
