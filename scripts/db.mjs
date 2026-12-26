import path from 'node:path';
import Database from 'better-sqlite3';

try {
  process.loadEnvFile('.env.local');
} catch {}

const dir = path.resolve(process.env.DATA_DIR || 'storage');
const db = new Database(path.join(dir, 'pbs.db'), { fileMustExist: true });
const command = process.argv[2] || 'leads';

if (command === 'backup') {
  const target = path.join(dir, `pbs-backup-${new Date().toISOString().slice(0, 10)}.db`);
  await db.backup(target);
  console.log(target);
} else {
  console.log(JSON.stringify(db.prepare(`SELECT * FROM ${['chats', 'catalog_requests'].includes(command) ? command : 'leads'} ORDER BY id DESC`).all(), null, 2));
}
db.close();
