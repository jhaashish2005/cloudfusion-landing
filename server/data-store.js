import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const databaseFile = path.join(directory, 'data.json');

/*
 * Demo data used the first time the app runs (or if data.json is missing or
 * corrupt). Totals add up to 60 GB with 32 GB used, matching the landing page
 * preview. Replace or remove these accounts once real Google Drives are
 * connected.
 */
const seed = {
  accounts: [
    {
      id: 'demo-personal',
      name: 'Personal Drive',
      email: 'personal@cloudfusion.demo',
      color: '#0877e6',
      total: 15,
      used: 5.4,
      provider: 'demo',
    },
    {
      id: 'demo-work',
      name: 'Work Drive',
      email: 'work@cloudfusion.demo',
      color: '#6c6bff',
      total: 30,
      used: 19.2,
      provider: 'demo',
    },
    {
      id: 'demo-archive',
      name: 'Archive Drive',
      email: 'archive@cloudfusion.demo',
      color: '#1bb78c',
      total: 15,
      used: 7.4,
      provider: 'demo',
    },
  ],

  files: [
    {
      id: 'demo-file-proposal',
      name: 'Project proposal.pdf',
      type: 'PDF',
      size: '2.4 MB',
      bytes: 2516582,
      accountId: 'demo-personal',
      folder: 'Docs',
      updated: 'Today',
    },
    {
      id: 'demo-file-assets',
      name: 'Product assets',
      type: 'Folder',
      size: '84 items',
      bytes: 0,
      accountId: 'demo-work',
      folder: 'Photos',
      updated: 'Today',
    },
    {
      id: 'demo-file-planning',
      name: 'Q3 planning.xlsx',
      type: 'Sheet',
      size: '840 KB',
      bytes: 860160,
      accountId: 'demo-work',
      folder: 'Sheets',
      updated: 'Yesterday',
    },
    {
      id: 'demo-file-brand',
      name: 'Brand assets.zip',
      type: 'Archive',
      size: '128 MB',
      bytes: 134217728,
      accountId: 'demo-archive',
      folder: 'Archive',
      updated: '3 days ago',
    },
    {
      id: 'demo-file-offsite',
      name: 'Team offsite.jpg',
      type: 'Image',
      size: '3.1 MB',
      bytes: 3250585,
      accountId: 'demo-personal',
      folder: 'Photos',
      updated: 'Last week',
    },
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function isValidStore(value) {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    Array.isArray(value.accounts) &&
    Array.isArray(value.files)
  );
}

export function readStore() {
  if (!fs.existsSync(databaseFile)) {
    const fresh = clone(seed);
    writeStore(fresh);
    return fresh;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(databaseFile, 'utf8'));

    if (!isValidStore(parsed)) {
      throw new Error('data.json does not contain a valid store');
    }

    return parsed;
  } catch (error) {
    console.warn(`Resetting ${path.basename(databaseFile)}: ${error.message}`);

    const fresh = clone(seed);
    writeStore(fresh);
    return fresh;
  }
}

export function writeStore(data) {
  const temporaryFile = `${databaseFile}.tmp`;

  fs.writeFileSync(temporaryFile, JSON.stringify(data, null, 2));
  fs.renameSync(temporaryFile, databaseFile);
}
