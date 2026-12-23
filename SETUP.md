# Setup Guide (Multi-Tenant Cloud Sync & Deployment)

This guide walks through configuring **Cloudinary**, **Firebase** (Auth, Firestore, Cloud Messaging), and **Vercel** for your own deployment of **Us – Multi-Tenant Sync PWA**.

---

## 1. Cloudinary Setup (Media & Avatar Storage)

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. Go to **Settings → Upload → Upload presets → Add upload preset**.
   - **Signing mode**: `Unsigned`
   - Uploads are scoped dynamically by folder (`couples/{coupleId}/memories` and `users/{uid}/avatar`).
3. Save the preset name and copy your **Cloud name** from the dashboard.
4. Add both to `.env` (and Vercel Environment Variables):
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
   ```

---

## 2. Firebase Setup (Auth, Firestore & Security Rules)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Add a **Web app** and copy the config values into `.env`:
   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```
3. Update the placeholder `firebase.initializeApp({...})` config and `APP_URL` inside `public/firebase-messaging-sw.js` (service workers cannot read `import.meta.env`).
4. In **Build → Authentication → Sign-in method**, enable **Email/Password**.
5. In **Build → Firestore Database**, create a database and go to **Rules**.
6. Copy the entire contents of `firestore.rules` into the editor and click **Publish**.

### Multi-Tenant Firestore Schema

- `users/{uid}` — `{ uid, name, email, avatarUrl, coupleId, fcmTokens[], createdAt }`
- `inviteCodes/{code}` — `{ coupleId, ownerUid, createdAt }` (exact `get` lookup only; `list` denied)
- `couples/{coupleId}` — `{ memberIds[], inviteCode, anniversaryDate, nextMeetDate, hugCount, lastHugBy, lastHugByName, lastHugAt, createdAt }`
  - `moods/{uid}` — `{ mood, note, updatedAt, reaction }`
  - `memories`, `letters`, `importantDates`, `jarNotes`, `bucketList`, `songs`, `reasons`
  - `state/{surpriseBox | dailyAnswers | quiz | goodnight}`
- `passwordResets/{email}` — server-only hashed OTP documents (denied to all client SDKs)

---

## 3. Firebase Cloud Messaging & Vercel Serverless Routes

1. In **Firebase Console → Project Settings → Cloud Messaging → Web Push certificates**, generate a key pair and set:
   ```env
   VITE_FIREBASE_VAPID_KEY=your_public_vapid_key
   ```
2. In **Project Settings → Service accounts**, generate a private key JSON file (never commit it!).
3. In your **Vercel Project → Settings → Environment Variables**, configure:
   - All `VITE_*` variables from `.env.example`
   - `FIREBASE_SERVICE_ACCOUNT` — the full single-line JSON contents of your service account key
   - `EMAIL_USER` — sender Gmail address for OTP reset and password-changed emails
   - `EMAIL_APP_PASS` — 16-character Gmail App Password
   - `APP_NAME` — optional display name for email templates (defaults to `Us.`)
   - `APP_URL` — your deployed URL (e.g., `https://your-app.vercel.app`)

4. Deploy to Vercel. On each device, sign in, open your profile, and tap **Enable Notifications** to save your device token under `users/{uid}.fcmTokens`.

> **Note:** `package.json` includes `"overrides": { "jose": "5.9.6" }` to maintain CommonJS compatibility with `firebase-admin` / `jwks-rsa` in Vercel's Node serverless runtime.
