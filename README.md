# CloudFusion landing page

A full-stack React + Material UI app for **CloudFusion – Unified Multi-Google Drive Storage**. It has an Express API, a persistent local demo data store, unified file search, storage analytics, automatic free-space upload routing, and Google OAuth integration that becomes active after credentials are configured.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Both the frontend and backend start with this one command. Click **Get Started** to open the working workspace.

## Demo mode

The project works immediately in demo mode with three sample Drive accounts. Uploaded files are recorded in `server/data.json` and are routed to the account with the most free storage. Demo uploads store metadata only; they do not copy the file to Google Drive.

## Connect real Google Drives

1. In Google Cloud Console, create a project and enable **Google Drive API**.
2. Create an OAuth web client and add this redirect URI:
   `http://localhost:5000/auth/google/callback`
3. Copy `.env.example` to `.env`, then add your Client ID and Client Secret.
4. Restart `npm run dev`, open the workspace and choose **Connect Google Drive**.

Do not commit or share your `.env` file.

To create a production bundle:

```bash
npm run build
```
