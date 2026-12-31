import { NextResponse } from 'next/server';

const MAX_BODY_CHARS = 100 * 1024;

async function readLimited(request, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > maxBytes) {
      throw new Error('Request body is too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function parseJsonBody(request, maxLength = MAX_BODY_CHARS) {
  if (Number(request.headers.get('content-length')) > maxLength * 4) {
    throw new Error('Request body is too large');
  }
  const raw = await readLimited(request, maxLength * 4);
  if (!raw) {
    throw new Error('Request body is required');
  }
  if (raw.length > maxLength) {
    throw new Error('Request body is too large');
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new Error('Request body must be valid JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Request body must be a JSON object');
  }
  return body;
}

const WINDOW_MS = 60 * 1000;

const clientIp = (request) => request.headers.get('x-forwarded-for')?.split(',').at(-1).trim() || 'local';

export const RequestService = {
  clientIp,
  withRateLimit:(handler, max = 5) => {
    const hits = new Map();
    let windowStart = 0;
    let total = 0;
    return async (request) => {
      if (Date.now() - windowStart > WINDOW_MS) {
        windowStart = Date.now();
        hits.clear();
        total = 0;
      }
      const ip = clientIp(request);
      hits.set(ip, (hits.get(ip) || 0) + 1);
      if (hits.get(ip) > max || ++total > max * 30) {
        return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
      }
      return handler(request);
    };
  },
  withJsonBody: (handler) => async (request) => {
    let body;
    try {
      body = await parseJsonBody(request);
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    try {
      return await handler(body, request);
    } catch (err) {
      console.error('Request failed:', err.message);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  },
};
