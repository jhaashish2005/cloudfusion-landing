import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { google } from 'googleapis';
import { Readable } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStore, writeStore } from './data-store.js';

const app = express();
const port = process.env.PORT || 5000;

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const GIGABYTE = 1024 ** 3;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES }
});

const frontendUrl = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
).replace(/\/+$/, '');

const redirectUri =
  process.env.GOOGLE_REDIRECT_URI ||
  `http://localhost:${port}/auth/google/callback`;

const hasGoogleConfig = Boolean(
  process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    !process.env.GOOGLE_CLIENT_ID.startsWith('your-') &&
    !process.env.GOOGLE_CLIENT_SECRET.startsWith('your-')
);

const makeOAuth = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );

app.use(cors({ origin: frontendUrl }));
app.use(express.json());

/* =========================
   HELPERS
========================= */

function summary(data) {
  const total = data.accounts.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  const used = data.accounts.reduce(
    (sum, item) => sum + Number(item.used || 0),
    0
  );

  return {
    total,
    used,
    free: Math.max(0, total - used),
    percent: total
      ? Math.min(100, Math.round((used / total) * 100))
      : 0
  };
}

function freeSpace(account) {
  const total = Number(account.total || 0);
  const used = Number(account.used || 0);

  // Google Workspace accounts can report a limit of 0 (unlimited storage).
  if (total <= 0) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(0, total - used);
}

function toGigabytes(bytes) {
  return Number(bytes || 0) / GIGABYTE;
}

function formatBytes(bytes) {
  const value = Number(bytes);

  if (!Number.isFinite(value) || value <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1
  );
  const amount = value / 1024 ** exponent;

  return `${
    amount >= 10 || exponent === 0
      ? Math.round(amount)
      : amount.toFixed(1)
  } ${units[exponent]}`;
}

const googleFileTypes = {
  'application/vnd.google-apps.folder': 'Folder',
  'application/vnd.google-apps.document': 'Doc',
  'application/vnd.google-apps.spreadsheet': 'Sheet',
  'application/vnd.google-apps.presentation': 'Slides',
  'application/vnd.google-apps.form': 'Form',
  'application/vnd.google-apps.drawing': 'Drawing',
  'application/vnd.google-apps.script': 'Script'
};

function fileType(mimeType = '') {
  if (googleFileTypes[mimeType]) {
    return googleFileTypes[mimeType];
  }

  return (
    mimeType.split('/').pop()?.toUpperCase() || 'File'
  );
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character]
  );
}

async function listDriveFiles(drive) {
  const files = [];
  let pageToken;

  do {
    const { data } = await drive.files.list({
      pageSize: 1000,
      q: 'trashed = false',
      pageToken,
      fields:
        'nextPageToken, files(id,name,mimeType,size,modifiedTime,webViewLink,webContentLink)'
    });

    files.push(...(data.files || []));
    pageToken = data.nextPageToken;
  } while (pageToken);

  return files;
}

/* =========================
   API
========================= */

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: hasGoogleConfig ? 'google-ready' : 'demo'
  });
});

app.get('/api/dashboard', (_req, res) => {
  const data = readStore();

  res.json({
    summary: summary(data),
    accounts: data.accounts,
    files: data.files
  });
});

app.get('/api/files', (req, res) => {
  const query = String(req.query.q || '')
    .toLowerCase()
    .trim();

  const data = readStore();

  const files = query
    ? data.files.filter((file) => {
        const account = data.accounts.find(
          (item) => item.id === file.accountId
        );

        return `${file.name} ${file.type} ${file.folder} ${account?.name || ''}`
          .toLowerCase()
          .includes(query);
      })
    : data.files;

  res.json(files);
});

app.post(
  '/api/files/upload',
  upload.single('file'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: 'Select a file to upload.'
      });
    }

    const data = readStore();

    const account = [...data.accounts].sort(
      (a, b) => freeSpace(b) - freeSpace(a)
    )[0];

    if (!account) {
      return res.status(400).json({
        error: 'Connect a Google Drive account first.'
      });
    }

    const sizeGB = toGigabytes(req.file.size);

    if (freeSpace(account) < sizeGB) {
      return res.status(400).json({
        error: 'Not enough free space across your connected accounts.'
      });
    }

    account.used = Number(
      (Number(account.used || 0) + sizeGB).toFixed(4)
    );

    const file = {
      id: `local-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      name: req.file.originalname,
      type: fileType(req.file.mimetype),
      size: formatBytes(req.file.size),
      bytes: req.file.size,
      accountId: account.id,
      folder: 'Uploads',
      updated: 'Just now'
    };

    const finish = () => {
      data.files.unshift(file);
      writeStore(data);

      res.status(201).json({
        file,
        uploadedTo: account.name,
        summary: summary(data)
      });
    };

    if (account.provider !== 'google') {
      return finish();
    }

    const oauth = makeOAuth();

    oauth.setCredentials(account.tokens);

    google
      .drive({
        version: 'v3',
        auth: oauth
      })
      .files.create({
        requestBody: {
          name: req.file.originalname
        },
        media: {
          mimeType: req.file.mimetype,
          body: Readable.from(req.file.buffer)
        },
        fields: 'id,webViewLink'
      })
      .then(({ data: uploadedFile }) => {
        file.driveFileId = uploadedFile.id;
        file.webViewLink =
          uploadedFile.webViewLink || null;
        finish();
      })
      .catch((error) => {
        console.error('GOOGLE UPLOAD ERROR:', error);

        res.status(502).json({
          error: `Google Drive upload failed: ${error.message}`
        });
      });
  }
);

app.delete('/api/files/:id', (req, res) => {
  const data = readStore();
  const index = data.files.findIndex(
    (file) => file.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({
      error: 'File not found.'
    });
  }

  const [file] = data.files.splice(index, 1);
  const account = data.accounts.find(
    (item) => item.id === file.accountId
  );

  // Only demo/local accounts track usage locally. Google accounts report
  // their real quota, so subtracting here would make the numbers drift.
  if (
    account &&
    account.provider !== 'google' &&
    Number(file.bytes) > 0
  ) {
    account.used = Math.max(
      0,
      Number(
        (
          Number(account.used || 0) -
          toGigabytes(file.bytes)
        ).toFixed(4)
      )
    );
  }

  writeStore(data);

  res.json({
    message: 'File removed from CloudFusion.',
    summary: summary(data)
  });
});

app.delete('/api/accounts/:id', (req, res) => {
  const data = readStore();

  const accountId = req.params.id;

  const accountExists = data.accounts.some(
    (account) => account.id === accountId
  );

  if (!accountExists) {
    return res.status(404).json({
      error: 'Account not found.'
    });
  }

  data.accounts = data.accounts.filter(
    (account) => account.id !== accountId
  );

  data.files = data.files.filter(
    (file) => file.accountId !== accountId
  );

  writeStore(data);

  res.json({
    message: 'Google Drive account disconnected successfully.',
    summary: summary(data)
  });
});

/* =========================
   GOOGLE OAUTH
========================= */

app.get('/auth/google', (_req, res) => {
  if (!hasGoogleConfig) {
    return res.redirect(
      `${frontendUrl}/#dashboard?google=setup-required`
    );
  }

  const oauth = makeOAuth();

  const url = oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      // Full Drive access is required for listing files and uploading new
      // ones. drive.readonly would make uploads fail with 403.
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ]
  });

  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  try {
    if (!req.query.code) {
      return res.redirect(
        `${frontendUrl}/#dashboard?google=denied`
      );
    }

    const oauth = makeOAuth();

    const { tokens } = await oauth.getToken(req.query.code);

    oauth.setCredentials(tokens);

    const oauth2 = google.oauth2({
      version: 'v2',
      auth: oauth
    });

    const drive = google.drive({
      version: 'v3',
      auth: oauth
    });

    const [{ data: profile }, { data: about }, driveFiles] =
      await Promise.all([
        oauth2.userinfo.get(),

        drive.about.get({
          fields: 'storageQuota'
        }),

        listDriveFiles(drive)
      ]);

    const data = readStore();

    const id = `google-${profile.id}`;

    const account = {
      id,
      name: profile.name || 'Google Drive',
      email: profile.email,
      color: '#ea4335',
      total: Number(
        about.storageQuota?.limit || 0
      ) / GIGABYTE,
      used: Number(
        about.storageQuota?.usage || 0
      ) / GIGABYTE,
      provider: 'google',
      tokens
    };

    const previousTokens = data.accounts.find(
      (item) => item.id === id
    )?.tokens;

    // Google only returns a refresh token on the first consent. Keep the
    // existing one when a later sign-in omits it.
    if (!tokens.refresh_token && previousTokens?.refresh_token) {
      account.tokens = {
        ...tokens,
        refresh_token: previousTokens.refresh_token
      };
    }

    data.accounts = [
      ...data.accounts.filter(
        (item) => item.id !== id
      ),
      account
    ];

    data.files = [
      ...data.files.filter(
        (file) => file.accountId !== id
      ),

      ...driveFiles.map((file) => ({
        id: `google-file-${id}-${file.id}`,
        driveFileId: file.id,
        name: file.name,
        type: fileType(file.mimeType),
        size: file.size
          ? formatBytes(Number(file.size))
          : 'Google file',
        bytes: Number(file.size || 0),
        accountId: id,
        folder: 'Google Drive',
        updated: file.modifiedTime
          ? new Date(
              file.modifiedTime
            ).toLocaleDateString()
          : 'Recently',
        webViewLink: file.webViewLink || null,
        webContentLink: file.webContentLink || null
      }))
    ];

    writeStore(data);

    res.redirect(
      `${frontendUrl}/#dashboard?google=connected`
    );
  } catch (error) {
    console.error('GOOGLE CALLBACK ERROR:', error);

    res.status(500).send(`
      <h2>Google connection failed</h2>
      <pre>${escapeHtml(error.message)}</pre>
    `);
  }
});

/* =========================
   FALLBACKS
========================= */

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Serve the production build when one exists (`npm run build`).
const distDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'dist'
);

if (fs.existsSync(distDirectory)) {
  app.use(express.static(distDirectory));

  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api') ||
      req.path.startsWith('/auth')
    ) {
      return next();
    }

    res.sendFile(
      path.join(distDirectory, 'index.html')
    );
  });
}

// Multer errors (e.g. an oversized upload) are returned as JSON instead of
// Express' default HTML error page.
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    return res
      .status(
        error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
      )
      .json({
        error:
          error.code === 'LIMIT_FILE_SIZE'
            ? `File is too large. The maximum upload size is ${formatBytes(
                MAX_UPLOAD_BYTES
              )}.`
            : error.message
      });
  }

  console.error('UNHANDLED SERVER ERROR:', error);

  res.status(500).json({
    error: 'Something went wrong. Please try again.'
  });
});

app.listen(port, () => {
  console.log(
    `CloudFusion API listening at http://localhost:${port} (${
      hasGoogleConfig
        ? 'Google OAuth ready'
        : 'demo mode'
    })`
  );
});
