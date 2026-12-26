import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { DatabaseService, TABLES } from './DatabaseService';

const digest = (value) => createHash('sha256').update(value).digest();
const reply = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export const AdminService = {
  handle({ key, action, table, id, handled }) {
    const expected = process.env.ADMIN_KEY;
    if (!expected) return reply({ error: 'Admin is not configured' }, 503);
    if (typeof key !== 'string' || !timingSafeEqual(digest(key), digest(expected))) {
      return reply({ error: 'Wrong key' }, 401);
    }
    if (action) {
      if (!TABLES.includes(table) || !Number.isInteger(id)) return reply({ error: 'Invalid request' }, 400);
      if (action === 'delete') DatabaseService.remove(table, id);
      else if (action === 'handle' && table !== 'chats') DatabaseService.setHandled(table, id, handled === true);
      else return reply({ error: 'Invalid request' }, 400);
    }
    return reply({ tables: Object.fromEntries(TABLES.map((table) => [table, DatabaseService.list(table)])) });
  },
};
