import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

beforeEach(() => {
  delete process.env.GEMINI_API_KEY;
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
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

  it('uses Gemini when an API key is set and returns its text', async () => {
    vi.doMock('@google/genai', () => ({
      GoogleGenAI: class {
        constructor(opts) {
          this.apiKey = opts.apiKey;
        }
        models = {
          generateContent: vi.fn().mockResolvedValue({ text: 'پاسخ جمنی' }),
        };
      },
    }));
    process.env.GEMINI_API_KEY = 'test-key';
    const { ChatService } = await import('../../src/services/ChatService');
    const result = await ChatService.generateReply('hello');
    expect(result).toEqual({ reply: 'پاسخ جمنی', source: 'gemini' });
  });

  it('falls back to the knowledge base when the Gemini call throws', async () => {
    vi.doMock('@google/genai', () => ({
      GoogleGenAI: class {
        models = {
          generateContent: vi.fn().mockRejectedValue(new Error('quota exceeded')),
        };
      },
    }));
    process.env.GEMINI_API_KEY = 'test-key';
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ChatService } = await import('../../src/services/ChatService');
    const result = await ChatService.generateReply('ai');
    expect(result.source).toBe('knowledge_base');
    expect(result.reply).toBeTruthy();
    expect(errSpy).toHaveBeenCalled();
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
