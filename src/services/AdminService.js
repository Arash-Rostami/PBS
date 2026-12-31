import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { DatabaseService, TABLES } from './DatabaseService';
import { MAIL_EVENTS } from '../lib/adminRecords';
import { isEmail, LIMITS, sanitize } from '../lib/validation';

const digest = (value) => createHash('sha256').update(value).digest();
const reply = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const COOKIE = 'pbs_admin';
const SESSION_SECONDS = 60 * 60;
const MAX_BULK = 5000;
const same = (a, b) => timingSafeEqual(digest(a), digest(b));
const sign = (expiry, secret) => `${expiry}.${createHmac('sha256', secret).update(String(expiry)).digest('hex')}`;
const hasSession = (request, secret) => {
  const token = request?.headers.get('cookie')?.match(/(?:^|;\s*)pbs_admin=([^;]+)/)?.[1];
  const expiry = Number(token?.split('.')[0]);
  return expiry > Date.now() && same(token, sign(expiry, secret));
};
const withCookie = (response, value, maxAge) => {
  response.cookies.set(COOKIE, value, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/admin', maxAge });
  return response;
};

export const AdminService = {
  handle({ key, action, table, id, ids, handled,read, priority, note, name, email, events, active }, request) {
    const expected = process.env.ADMIN_KEY;
    if (!expected) return reply({ error: 'Admin is not configured' }, 503);
    if (action === 'logout') return withCookie(reply({}), '', 0);
    const login = typeof key === 'string' && key !== '';
    if (login ? !same(key, expected) : !hasSession(request, expected)) return reply({ error: 'Wrong key' }, 401);
    if (action === 'recipient') {
      const address = sanitize(email).toLowerCase();
      if (!isEmail(address) || !Array.isArray(events)) return reply({ error: 'Invalid request' }, 400);
      DatabaseService.saveRecipient({ name: sanitize(name).slice(0, LIMITS.name), email: address, events: MAIL_EVENTS.filter((event) => events.includes(event)), active: active !== false });
    } else if (action === 'remove_recipient') {
      if (!Number.isInteger(id)) return reply({ error: 'Invalid request' }, 400);
      DatabaseService.removeRecipient(id);
    } else if (action) {
      const targets = ['read', 'delete'].includes(action) && Array.isArray(ids) ? ids : [id];
      if (!TABLES.includes(table) || !targets.length || targets.length > MAX_BULK || !targets.every(Number.isInteger)) return reply({ error: 'Invalid request' }, 400);
      if (action === 'delete') DatabaseService.remove(table, targets);
      else if (action === 'read') DatabaseService.setRead(table, targets, read === true);
      else if (action === 'priority' && [0, 1, 2].includes(priority)) DatabaseService.setPriority(table, id, priority);
      else if (action === 'note' && typeof note === 'string' && note.length <= 2000) DatabaseService.setNote(table, id, note.trim());
      else if (action === 'handle' && table !== 'chats') DatabaseService.setHandled(table, id, handled === true);
      else return reply({ error: 'Invalid request' }, 400);
    }
    const response = reply({ tables: Object.fromEntries(TABLES.map((table) => [table, DatabaseService.list(table)])), recipients: DatabaseService.recipients() });
    return login ? withCookie(response, sign(Date.now() + SESSION_SECONDS * 1000, expected), SESSION_SECONDS) : response;
  },
};
