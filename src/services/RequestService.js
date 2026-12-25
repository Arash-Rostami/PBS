import { NextResponse } from 'next/server';

const MAX_BODY_CHARS = 100 * 1024;

async function parseJsonBody(request, maxLength = MAX_BODY_CHARS) {
  const raw = await request.text();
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

export const RequestService = {
  withJsonBody: (handler) => async (request) => {
    let body;
    try {
      body = await parseJsonBody(request);
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return handler(body, request);
  },
};
