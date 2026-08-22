import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { google } from 'googleapis';
import { Readable } from 'node:stream';
import { readStore, writeStore } from './data-store.js';

const app = express();
const port = process.env.PORT || 5000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

const hasGoogleConfig = Boolean(
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  !process.env.GOOGLE_CLIENT_ID.startsWith('your-')
);

const frontendUrl =
  process.env.FRONTEND_URL || 'http://localhost:5173';

const makeOAuth = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

app.use(cors({ origin: frontendUrl }));
app.use(express.json());

function summary(data) {
  const total = data.accounts.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const used = data.accounts.reduce(
    (sum, item) => sum + item.used,
    0
  );

  return {
    total,
    used,
    free: total - used,
    percent: total
      ? Math.round((used / total) * 100)
      : 0
  };
}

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
  const query = (req.query.q || '')
    .toLowerCase()
    .trim();

  const data = readStore();

  const files = query
    ? data.files.filter((file) =>
        `${file.name} ${file.type} ${file.folder}`
          .toLowerCase()
          .includes(query)
      )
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
      (a, b) =>
        (b.total - b.used) -
        (a.total - a.used)
    )[0];

    if (!account) {
      return res.status(400).json({
        error: 'Connect a Google Drive account first.'
      });
    }

    const sizeGB =
      req.file.size / (1024 ** 3);

    if (account.total - account.used < sizeGB) {
      return res.status(400).json({
        error: 'Not enough free space.'
      });
    }

    account.used = Number(
      (account.used + sizeGB).toFixed(4)
    );

    const file = {
      id: `local-${Date.now()}`,
      name: req.file.originalname,
      type:
        req.file.mimetype.split('/')[1]?.toUpperCase() ||
        'File',
      size: `${Math.max(
        1,
        Math.round(req.file.size / 1024)
      )} KB`,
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
        fields: 'id'
      })
      .then(finish)
      .catch((error) =>
        res.status(502).json({
          error: `Google Drive upload failed: ${error.message}`
        })
      );
  }
);

app.delete('/api/accounts/:id', (req, res) => {
  const data = readStore();

  const accountId = req.params.id;

  data.accounts = data.accounts.filter(
    (account) => account.id !== accountId
  );

  data.files = data.files.filter(
    (file) => file.accountId !== accountId
  );

  writeStore(data);

  res.json({
    message: 'Google Drive account disconnected successfully.'
  });
});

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
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ]
  });

  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  try {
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

    const [
      { data: profile },
      { data: about },
      { data: driveFiles }
    ] = await Promise.all([
      oauth2.userinfo.get(),

      drive.about.get({
        fields: 'storageQuota'
      }),

      drive.files.list({
        pageSize: 100,
        fields:
          'files(id,name,mimeType,size,modifiedTime,parents,webViewLink,webContentLink)'
      })
    ]);

    const data = readStore();

    const id = `google-${profile.id}`;

    const account = {
      id,
      name: profile.name || 'Google Drive',
      email: profile.email,
      color: '#ea4335',
      total:
        Number(
          about.storageQuota.limit || 0
        ) / (1024 ** 3),
      used:
        Number(
          about.storageQuota.usage || 0
        ) / (1024 ** 3),
      provider: 'google',
      tokens
    };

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

      ...driveFiles.files.map((file) => ({
        id: `google-file-${id}-${file.id}`,
        driveFileId: file.id,
        name: file.name,

        type:
          file.mimeType ===
          'application/vnd.google-apps.folder'
            ? 'Folder'
            : file.mimeType
                .split('/')
                .pop()
                .toUpperCase(),

        size: file.size
          ? `${Math.max(
              1,
              Math.round(
                Number(file.size) / 1024
              )
            )} KB`
          : 'Google file',

        accountId: id,
        folder: 'Google Drive',

        updated: file.modifiedTime
          ? new Date(
              file.modifiedTime
            ).toLocaleDateString()
          : 'Recently',

        webViewLink:
          file.webViewLink || null,

        webContentLink:
          file.webContentLink || null
      }))
    ];

    writeStore(data);

    res.redirect(
      `${frontendUrl}/#dashboard?google=connected`
    );

  } catch (error) {
    console.error(
      'GOOGLE CALLBACK ERROR:',
      error
    );

    res.status(500).send(`
      <h2>Google connection failed</h2>
      <pre>${error.message}</pre>
    `);
  }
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