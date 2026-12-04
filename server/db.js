import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { DEFAULT_SETTINGS, INITIAL_MODULES } from './seedCourse.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const ADMIN_DEFAULT_PASS = process.env.ADMIN_PASSWORD || 'avemaria2026';

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = {
      settings: structuredClone(DEFAULT_SETTINGS),
      admin: {
        username: 'admin',
        email: 'admin@avemariaeducacional.com.br',
        passwordHash: bcrypt.hashSync(ADMIN_DEFAULT_PASS, 10)
      },
      modules: structuredClone(INITIAL_MODULES),
      users: [],
      notifications: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function writeDb(db) {
  ensureDb();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function mutateDb(mutator) {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

export async function mutateDbAsync(mutator) {
  const db = readDb();
  const result = await mutator(db);
  writeDb(db);
  return result;
}
