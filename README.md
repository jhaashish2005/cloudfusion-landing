# CloudFusion landing page

A full-stack React + Material UI app for **CloudFusion – Unified Multi-Google Drive Storage**. It has an Express API, a persistent local demo data store, unified file search, storage analytics, automatic free-space upload routing, and Google OAuth integration that becomes active after credentials are configured.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Both the frontend and backend start with this one command. Click **Get Started** to open the working workspace.

## Demo mode

The project works immediately in demo mode with three sample Drive accounts and a few sample files. The demo store lives in `server/data.json`, which is created on first start and ignored by git. Delete that file to restore the sample data.

Uploaded files are routed to the account with the most free storage. Demo uploads store metadata only; they do not copy the file to Google Drive.

## Connect real Google Drives

1. In Google Cloud Console, create a project and enable **Google Drive API**.
2. Create an OAuth web client and add this redirect URI:
   `http://localhost:5000/auth/google/callback`
3. Copy `.env.example` to `.env`, then add your Client ID and Client Secret.
4. Restart `npm run dev`, open the workspace and choose **Connect Google Drive**.

CloudFusion requests full Google Drive access because it lists existing files and uploads new ones. OAuth tokens are stored in `server/data.json` (gitignored) in plain text for local development. Use an encrypted store before running this in production.

Do not commit or share your `.env` file.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | API server port |
| `FRONTEND_URL` | `http://localhost:5173` | Where OAuth redirects return to |
| `GOOGLE_CLIENT_ID` | – | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | – | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | `http://localhost:5000/auth/google/callback` | OAuth callback URL |

Without real Google credentials the app stays in demo mode.

## Production build

```bash
npm run build
npm start
```

The Express server automatically serves the built frontend from `dist/` while continuing to expose the `/api` and `/auth` routes.
