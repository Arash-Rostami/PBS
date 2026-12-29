import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { DatabaseService } from '../../src/services/DatabaseService';
import { isDayOff } from '../../src/lib/option';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

beforeEach(() => {
  delete process.env.GEMINI_API_KEY;
  process.env.GEMINI_MODEL = 'test-model';
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;
  delete process.env.GEMINI_BASE_URL;
  vi.resetModules();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ChatService (knowledge-base fallback)', () => {
  it('answers all five topic branches plus the default', async () => {
    const { ChatService } = await import('../../src/services/ChatService');
    const branches = [
      ['چتبات ایژنت', /هوش مصنوعی/],
      ['گزارش BI', /هوش تجاری/],
      ['تلفن تماس', /۰۲۱|021|آدرس/],
      ['نرم افزار سامانه', /وب‌اپلیکیشن/],
      ['فرآیند بهینه‌سازی', /BPM/],
      ['random gibberish xyz', /خوش آمدید/],
    ];
    for (const [message, pattern] of branches) {
      const result = await ChatService.generateReply(message);
      expect(result.source).toBe('knowledge_base');
      expect(result.reply).toMatch(pattern);
    }
  });

  it('sends the configured model to the configured endpoint and returns its text', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: 'پاسخ مدل' } }] }));
    vi.stubGlobal('fetch', fetchMock);
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.GEMINI_BASE_URL = 'https://ai.test/v1/';
    const { ChatService } = await import('../../src/services/ChatService');
    const result = await ChatService.generateReply('hello', [{ role: 'assistant', content: 'earlier' }]);
    expect(result).toEqual({ reply: 'پاسخ مدل', source: 'ai' });
    const [url, options] = fetchMock.mock.calls[0];
    expect(JSON.parse(options.body).messages[1].content).toBe('earlier');
    expect(url).toBe('https://ai.test/v1/chat/completions');
    expect(options.headers.authorization).toBe('Bearer test-key');
    expect(JSON.parse(options.body).model).toBe('test-model');
    const system = JSON.parse(options.body).messages[0].content;
    expect(system).toContain('هوش تجاری (BI)');
    expect(system).toContain('سازیبا');
    expect(system).toContain('Model Context Protocol');
    expect(system).toContain('/?view=blog');
    expect(system).not.toMatch(/\]\(site:|## Internal|\[object|۶۵ درصد|\n(content|about|contact)\./);
  });

  it('falls back to the knowledge base when the AI endpoint fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('quota exceeded', { status: 429 })));
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.GEMINI_BASE_URL = 'https://ai.test/v1';
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ChatService } = await import('../../src/services/ChatService');
    const result = await ChatService.generateReply('ai');
    expect(result.source).toBe('knowledge_base');
    expect(result.reply).toBeTruthy();
    expect(errSpy).toHaveBeenCalled();
  });

  it('stops calling the AI once a visitor reaches the daily cap', async () => {
    const fetchMock = vi.fn().mockImplementation(async () => Response.json({ choices: [{ message: { content: 'ok' } }] }));
    vi.stubGlobal('fetch', fetchMock);
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.GEMINI_BASE_URL = 'https://ai.test/v1';
    const { ChatService } = await import('../../src/services/ChatService');
    for (let i = 0; i < 20; i += 1) await ChatService.generateReply('ai', [], '203.0.113.9');
    expect((await ChatService.generateReply('ai', [], '203.0.113.9')).source).toBe('knowledge_base');
    expect(fetchMock).toHaveBeenCalledTimes(20);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).max_tokens).toBe(1500);
  });

  it('gives up on a slow AI endpoint and survives an empty or malformed reply', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.GEMINI_BASE_URL = 'https://ai.test/v1';
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ChatService } = await import('../../src/services/ChatService');
    const fetchMock = vi.fn().mockRejectedValue(new DOMException('timed out', 'TimeoutError'));
    vi.stubGlobal('fetch', fetchMock);
    expect((await ChatService.generateReply('ai')).source).toBe('knowledge_base');
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [] })));
    expect((await ChatService.generateReply('ai')).reply).toBeTruthy();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 200 })));
    expect((await ChatService.generateReply('ai')).source).toBe('knowledge_base');
  });
});

describe('TelemetryService', () => {
  it('returns complete system info with host from request', async () => {
    const { TelemetryService } = await import('../../src/services/TelemetryService');
    // undici strips the forbidden Host header from Request objects
    const request = { headers: { get: (name) => (name === 'host' ? 'persolbs.com' : null) } };
    const info = await TelemetryService.getSystemInfo(request);
    expect(info.server.host).toBe('persolbs.com');
    expect(info.server.protocol).toBe('https');
    expect(info.server.geo).toBeNull();
    expect(info.timestamp).toBeTruthy();
  });

  it('defaults to localhost host and http protocol without request headers', async () => {
    const { TelemetryService } = await import('../../src/services/TelemetryService');
    const info = await TelemetryService.getSystemInfo(null);
    expect(info.server.host).toBe('localhost');
    expect(info.server.protocol).toBe('http');
  });

  it('caches the geo lookup for 15 minutes', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        country: 'Iran',
        country_code: 'IR',
        city: 'Tehran',
        region: 'Tehran',
        connection: { isp: 'Test ISP' },
        timezone: { id: 'Asia/Tehran' },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const { TelemetryService } = await import('../../src/services/TelemetryService');
    const first = await TelemetryService.getSystemInfo(null);
    const second = await TelemetryService.getSystemInfo(null);
    expect(first.server.geo).toMatchObject({ city: 'Tehran', country: 'Iran', isp: 'Test ISP' });
    expect(second.server.geo).toEqual(first.server.geo);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the last cached geo when a refresh fails', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, country: 'Iran', city: 'Tehran', connection: {}, timezone: { id: 'Asia/Tehran' } }),
    });
    vi.stubGlobal('fetch', okFetch);
    const mod = await import('../../src/services/TelemetryService');
    await mod.TelemetryService.getSystemInfo(null);
    vi.resetModules();
    vi.unstubAllGlobals();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const fresh = await import('../../src/services/TelemetryService');
    const info = await fresh.TelemetryService.getSystemInfo(null);
    expect(info.server.geo).toBeNull();
  });
});

describe('ContactService bookings and messages', () => {
  const lead = { name: 'Arash', company: 'Persol', email: 'A@B.co', phone: '9123456789', lang: 'en' };
  const day = new Date(Date.now() + 7 * 86400000);
  while (isDayOff(day)) day.setUTCDate(day.getUTCDate() + 1);
  const meeting = { form: 'booking', service: 'bi-solutions', meetingDate: day.toISOString().slice(0, 10), meetingTime: '10:30', meetingFormat: 'online' };

  it('saves a booking in its own columns', async () => {
    const { ContactService } = await import('../../src/services/ContactService');
    ContactService.submit({ ...lead, ...meeting });
    expect(DatabaseService.list('leads')[0]).toMatchObject({ form: 'booking', service: 'bi-solutions', meeting_date: meeting.meetingDate, meeting_time: '10:30', meeting_format: 'online', details: null, email: 'a@b.co', phone: '09123456789' });
  });

  it('refuses a slot that is already booked and reports it', async () => {
    const { ContactService } = await import('../../src/services/ContactService');
    const slot = { ...lead, ...meeting, meetingTime: '12:00' };
    expect(ContactService.submit(slot).status).toBe(200);
    expect(ContactService.submit({ ...slot, phone: '09351111111' }).status).toBe(409);
    expect(DatabaseService.takenSlots()).toContain(`${meeting.meetingDate} 12:00`);
  });

  it('treats a retry as the same booking and caps bookings per phone', async () => {
    const { ContactService } = await import('../../src/services/ContactService');
    const book = (time) => ContactService.submit({ ...lead, ...meeting, phone: '09350000000', meetingTime: time });
    const first = await book('14:00').json();
    expect(await book('14:00').json()).toEqual(first);
    expect(book('15:30').status).toBe(200);
    expect(book('16:30').status).toBe(409);
  });

  it('rejects an invalid meeting and drops an unknown service', async () => {
    const { ContactService } = await import('../../src/services/ContactService');
    for (const bad of [{ meetingDate: '2020-01-01' }, { meetingDate: '2999-02-31' }, { meetingTime: '03:00' }, { meetingFormat: 'x' }]) {
      expect(ContactService.submit({ ...lead, ...meeting, ...bad }).status).toBe(400);
    }
    ContactService.submit({ ...lead, form: 'message', subject: 'Hello', details: 'a message', service: '<script>' });
    expect(DatabaseService.list('leads')[0]).toMatchObject({ subject: 'Hello', details: 'a message', service: null, meeting_date: null });
  });
});

describe('SeoService', () => {
  it('gives each section its own address, title and structured data', async () => {
    const { SeoService } = await import('../../src/services/SeoService');
    const bi = SeoService.metadata('bi-solutions');
    expect(bi.alternates.canonical).toBe('/?view=bi-solutions');
    expect(bi.title).not.toBe(SeoService.metadata('').title);
    expect(bi.description.length).toBeLessThanOrEqual(160);
    expect(JSON.parse(SeoService.structuredData('bi-solutions'))['@graph'].map((n) => n['@type'])).toContain('Service');
    expect(SeoService.sitemap()).toHaveLength(7);
    expect(SeoService.manifest().shortcuts.map((s) => s.url)).toEqual(['/?view=contact', '/?assistant']);
    expect(existsSync(join('public', SeoService.siteMetadata().icons.icon))).toBe(true);
    expect(SeoService.llmsText()).toContain('https://persolbs.com/?view=contact');
  });
});

describe('DatabaseService migrations', () => {
  it('upgrades an older database without losing rows', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pbs-old-'));
    const old = new Database(join(dir, 'pbs.db'));
    old.exec("CREATE TABLE catalog_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, email TEXT NOT NULL); INSERT INTO catalog_requests (email) VALUES ('old@b.co')");
    old.close();
    const previous = process.env.DATA_DIR;
    process.env.DATA_DIR = dir;
    DatabaseService.close();
    DatabaseService.saveCatalogRequest({ email: null, phone: '09123456789' });
    expect(DatabaseService.list('catalog_requests').map((r) => r.email)).toEqual([null, 'old@b.co']);
    DatabaseService.close();
    process.env.DATA_DIR = previous;
  });
});
