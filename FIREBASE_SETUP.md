# SRKDOST Barber Studio — Firebase & Deployment Setup Guide

## 1. Provisioned Firebase Resources
- **Project ID**: `skilled-airfoil-9klwk`
- **Firestore Database ID**: `ai-studio-90fff4d6-69c9-4bc3-bd98-ea2d7070653e`
- **Storage Bucket**: `skilled-airfoil-9klwk.firebasestorage.app`
- **Config File**: `firebase-applet-config.json` (with optional `VITE_FIREBASE_*` overrides in `src/lib/firebase.ts`)

## 2. Firebase CLI Deployment (Rules, Indexes & Storage Rules)
`firestore.rules` has been deployed for the Firestore database. Whenever deploying from a local workstation with Firebase CLI (`firebase login`) to sync composite indexes (`firestore.indexes.json`) and Firebase Storage rules (`storage.rules`):

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage --project skilled-airfoil-9klwk
```

## 3. Environment Variables Checklist

### Frontend (Vite / Vercel / Render)
Set only if overriding `firebase-applet-config.json`:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### Backend (Server-Side Only — Never expose to frontend)
- `ADMIN_PASSCODE` or `ADMIN_PASSCODE_HASH` (preferred bcrypt hash)
- `ADMIN_SESSION_SECRET` (32+ random characters for persistent `HttpOnly` session cookies across serverless cold starts)
- `GEMINI_API_KEY`
- `APP_URL` (your production domain, e.g. `https://srkdost.vercel.app`)
- `OWNER_NOTIFICATION_EMAIL` (default: `maliklakshya30@gmail.com`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and/or `RESEND_API_KEY`, `RESEND_FROM`

### Optional Server-Side Firebase Admin SDK (Standard / Upgraded Firebase Projects)
When running on a user-owned / Blaze Firebase project on Vercel or Render:
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (keep `\n` line breaks escaped if pasted as a single-line env var)

## 4. Generating a Bcrypt Hash for `ADMIN_PASSCODE_HASH`
Run locally to generate a cost-12 bcrypt hash without placing your plaintext passcode into config files:

```bash
node -e "const bcrypt=require('bcryptjs'); console.log(bcrypt.hashSync('YOUR_STRONG_PASSCODE', 12));"
```

Paste the resulting `$2b$12$...` string into `ADMIN_PASSCODE_HASH` in Vercel/Render/AI Studio Secrets.

## 5. Firebase Authentication Authorized Domains
In Firebase Console -> **Authentication** -> **Settings** -> **Authorized domains**, ensure your deployed Vercel (`*.vercel.app`) and Render (`*.onrender.com`) hostnames are listed so Google Sign-In works for the `/admin` portal.
