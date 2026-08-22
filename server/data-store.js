import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const databaseFile = path.join(directory, 'data.json');

const seed = {
  accounts: [],
files: [],
};

export function readStore() {
  if (!fs.existsSync(databaseFile)) fs.writeFileSync(databaseFile, JSON.stringify(seed, null, 2));
  return JSON.parse(fs.readFileSync(databaseFile, 'utf8'));
}

export function writeStore(data) { fs.writeFileSync(databaseFile, JSON.stringify(data, null, 2)); }
