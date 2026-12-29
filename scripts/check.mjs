import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Database from 'better-sqlite3';

try {
  process.loadEnvFile('.env.local');
} catch {}

const env = process.env;
const say = (level, text) => {
  console.log(`[${level}]`.padEnd(7) + text);
  if (level === 'FAIL') process.exitCode = 1;
};
const has = (names) => names.every((name) => env[name]);

const [major, minor] = process.versions.node.split('.').map(Number);
say(major > 20 || (major === 20 && minor >= 19) ? 'OK' : 'FAIL', `Node ${process.versions.node}`);

for (const [label, names, level] of [
  ['admin panel', ['ADMIN_KEY'], 'FAIL'],
  ['AI assistant', ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_BASE_URL'], 'WARN'],
  ['lead emails', ['MAIL_HOST', 'MAIL_PORT', 'MAIL_USERNAME', 'MAIL_PASSWORD'], 'WARN'],
]) say(has(names) ? 'OK' : level, has(names) ? `${label} settings present` : `${label}: missing ${names.filter((name) => !env[name]).join(', ')}`);

const dir = path.resolve(env.DATA_DIR || 'storage');
try {
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, '.check'), '');
  rmSync(path.join(dir, '.check'));
  say('OK', `data folder writable: ${dir}`);
} catch (err) {
  say('FAIL', `data folder not writable: ${err.message}`);
}

const file = path.join(dir, 'pbs.db');
if (existsSync(file)) {
  try {
    const db = new Database(file, { readonly: true });
    const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
    say('OK', `database: ${count('leads')} leads, ${count('chats')} chats, ${count('catalog_requests')} catalog requests`);
    db.close();
  } catch (err) {
    say('FAIL', `database: ${err.message}`);
  }
} else say('WARN', 'no database yet: it appears with the first visit that saves or reads data');

const backups = path.join(dir, 'backups');
const latest = existsSync(backups) && readdirSync(backups).filter((name) => name.endsWith('.db')).sort().pop();
say(latest ? 'OK' : 'WARN', latest ? `latest backup: ${latest}` : 'no backup yet');

const home = `http://localhost:${env.PORT || 3000}/`;
try {
  const res = await fetch(home, { signal: AbortSignal.timeout(20000) });
  say(res.ok ? 'OK' : 'FAIL', `home page ${res.status} at ${home}`);
} catch {
  say('WARN', `no answer at ${home}`);
}

if (env.MAIL_HOST) {
  const port = Number(env.MAIL_PORT) || 587;
  const open = await new Promise((done) => {
    const socket = net.connect({ host: env.MAIL_HOST, port, timeout: 6000 });
    const end = (ok) => {
      socket.destroy();
      done(ok);
    };
    socket.on('connect', () => end(true)).on('timeout', () => end(false)).on('error', () => end(false));
  });
  say(open ? 'OK' : 'FAIL', `mail server port ${port} ${open ? 'open' : 'unreachable'}`);
}

if (env.GEMINI_BASE_URL) {
  try {
    await fetch(env.GEMINI_BASE_URL, { signal: AbortSignal.timeout(10000) });
    say('OK', 'AI server reachable');
  } catch {
    say('FAIL', 'AI server unreachable');
  }
}
