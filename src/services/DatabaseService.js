import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  product TEXT,
  service TEXT,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  details TEXT
);
CREATE TABLE IF NOT EXISTS chats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  message TEXT NOT NULL,
  reply TEXT NOT NULL,
  source TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS catalog_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  email TEXT NOT NULL
);`;

export const TABLES = ['leads', 'chats', 'catalog_requests'];

const MIGRATIONS = [
  `ALTER TABLE leads ADD COLUMN form TEXT;
  ALTER TABLE catalog_requests RENAME TO catalog_requests_old;
  CREATE TABLE catalog_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    email TEXT,
    phone TEXT
  );
  INSERT INTO catalog_requests (id, created_at, email) SELECT id, created_at, email FROM catalog_requests_old;
  DROP TABLE catalog_requests_old;`,
  `ALTER TABLE leads ADD COLUMN subject TEXT;
  ALTER TABLE leads ADD COLUMN meeting_date TEXT;
  ALTER TABLE leads ADD COLUMN meeting_time TEXT;
  ALTER TABLE leads ADD COLUMN meeting_format TEXT;
  ALTER TABLE catalog_requests ADD COLUMN product TEXT;`,
  `ALTER TABLE leads ADD COLUMN handled INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE catalog_requests ADD COLUMN handled INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE leads ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE chats ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE catalog_requests ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE leads ADD COLUMN priority INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE chats ADD COLUMN priority INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE catalog_requests ADD COLUMN priority INTEGER NOT NULL DEFAULT 1;`,
  `ALTER TABLE leads ADD COLUMN note TEXT;
  ALTER TABLE chats ADD COLUMN note TEXT;
  ALTER TABLE catalog_requests ADD COLUMN note TEXT;`,
  `CREATE TABLE recipients (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT NOT NULL UNIQUE, events TEXT NOT NULL DEFAULT '');`,
  `ALTER TABLE recipients ADD COLUMN active INTEGER NOT NULL DEFAULT 1;`,
];

const migrate = (database) => database.transaction(() => {
  const version = database.pragma('user_version', { simple: true });
  for (const step of MIGRATIONS.slice(version)) database.exec(step);
  database.pragma(`user_version = ${Math.max(version, MIGRATIONS.length)}`);
}).immediate();

const KEPT_BACKUPS = 14;
const MAX_LISTED_CHATS = 2000;

let db;
let dataDir;
let backingUp = false;

function open() {
  if (!db) {
    dataDir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || 'storage');
    mkdirSync(dataDir, { recursive: true });
    if (process.env.NODE_ENV === 'production' && !process.env.DATA_DIR) console.warn(`DATA_DIR is not set; data is stored in ${dataDir}`);
    const connection = new Database(path.join(dataDir, 'pbs.db'));
    try {
      connection.pragma('journal_mode = WAL');
      connection.exec(SCHEMA);
      migrate(connection);
    } catch (err) {
      connection.close();
      throw err;
    }
    db = connection;
  }
  return db;
}

const discard = (file) => {
  try {
    rmSync(file, { force: true });
  } catch {}
};

async function backupDaily() {
  const dir = path.join(dataDir, 'backups');
  const target = path.join(dir, `pbs-${new Date().toISOString().slice(0, 10)}.db`);
  if (backingUp || existsSync(target)) return;
  backingUp = true;
  try {
    mkdirSync(dir, { recursive: true });
    discard(`${target}.tmp`);
    await db.backup(`${target}.tmp`);
    renameSync(`${target}.tmp`, target);
    for (const old of readdirSync(dir).filter((name) => name.endsWith('.db')).sort().slice(0, -KEPT_BACKUPS)) rmSync(path.join(dir, old));
  } catch (err) {
    console.error('Backup failed:', err.message);
    discard(`${target}.tmp`);
  } finally {
    backingUp = false;
  }
}

const insert = (table, row) => {
  const keys = Object.keys(row);
  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map((key) => `@${key}`).join(', ')})`;
  const id = Number(open().prepare(sql).run(row).lastInsertRowid);
  backupDaily();
  return id;
};

const each = (sql, ids, ...values) => {
  const statement = open().prepare(sql);
  db.transaction(() => ids.forEach((id) => statement.run(...values, id)))();
};

export const DatabaseService = {
  saveLead: (lead) => insert('leads', lead),
  saveChat: (chat) => insert('chats', chat),
  saveCatalogRequest: (request) => insert('catalog_requests', request),
  list: (table) => open().prepare(`SELECT * FROM ${TABLES.includes(table) ? table : 'leads'} ORDER BY id DESC LIMIT ?`).all(table === 'chats' ? MAX_LISTED_CHATS : -1),
  takenSlots: () => open().prepare("SELECT meeting_date || ' ' || meeting_time FROM leads WHERE form = 'booking' AND meeting_date >= date('now')").pluck().all(),
  setHandled: (table, id, handled) => open().prepare(`UPDATE ${table === 'catalog_requests' ? table : 'leads'} SET handled = ? WHERE id = ?`).run(handled ? 1 : 0, id),
  setRead: (table, ids, read) => TABLES.includes(table) && each(`UPDATE ${table} SET is_read = ? WHERE id = ?`, ids, read ? 1 : 0),
  setPriority: (table, id, priority) => TABLES.includes(table) && open().prepare(`UPDATE ${table} SET priority = ? WHERE id = ?`).run(priority, id),
  setNote: (table, id, note) => TABLES.includes(table) && open().prepare(`UPDATE ${table} SET note = ? WHERE id = ?`).run(note || null, id),
  remove: (table, ids) => TABLES.includes(table) && each(`DELETE FROM ${table} WHERE id = ?`, ids),
  recipients: () => open().prepare('SELECT * FROM recipients ORDER BY id').all().map((row) => ({ ...row, events: row.events.split(',').filter(Boolean) })),
  saveRecipient: ({ name, email, events, active }) => open().prepare('INSERT INTO recipients (name, email, events, active) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name = excluded.name, events = excluded.events, active = excluded.active').run(name || null, email, events.join(','), active ? 1 : 0),
  removeRecipient: (id) => open().prepare('DELETE FROM recipients WHERE id = ?').run(id),
  upcomingBookings: (phone) => open().prepare("SELECT id, meeting_date, meeting_time FROM leads WHERE form = 'booking' AND phone = ? AND meeting_date >= date('now')").all(phone),
  close: () => {
    db?.close();
    db = undefined;
  },
};
