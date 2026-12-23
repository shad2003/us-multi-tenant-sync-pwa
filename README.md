# Us – Multi-Tenant Sync PWA

A private, invite-only web application where paired users connect inside an isolated workspace via a unique pairing code to exchange updates live.

**Live Demo:** [https://us-couples-app-three.vercel.app](https://us-couples-app-three.vercel.app)

## Key Features

- **Invite-Only Pairing Code Workspaces:** Users sign up, create an isolated workspace (`couples/{coupleId}`), and receive a unique 6-character pairing code and shareable link (`/?join=CODE`). Exact-lookup `inviteCodes/{code}` indexing and strict Firestore Security Rules enforce a hard limit of 2 paired members per workspace with zero cross-tenant exposure.
- **Real-Time Sync:** Live Firestore `onSnapshot` listeners keep moods, supportive notes, emoji quick reactions, countdowns, interactive events ("Send a Hug" with burst animations), daily questions, couple quizzes, and shared bucket lists synchronized instantaneously across devices.
- **Instant Background Push Alerts:** Firebase Cloud Messaging (FCM) integrated with a unified service worker and Vercel serverless API (`/api/send-push`) delivers foreground and background notifications for hugs, notes, reactions, letters, and goodnight messages, while automatically pruning expired device tokens.
- **Smooth Media Uploads:** Client-side image compression paired with direct unsigned Cloudinary uploads scoped per tenant (`couples/{coupleId}/memories` and `users/{uid}/avatar`), storing only optimized `secure_url` references in Firestore.
- **Shared Memories & Letters:** Polaroid-style memory gallery with album filters, editing, and full-screen lightbox viewer; sealed "Open When" letters with handwritten typography; a digital Love Jar; a date-locked Surprise Box; and a shared "Our Song" playlist.
- **Account Security:** Email/password authentication via Firebase Auth, 6-digit OTP password reset via email (`/api/password-reset-otp`), in-app password changes, and password-changed confirmation emails (`/api/send-password-changed`).

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS v4, Lucide React
- **Backend & Real-Time Data:** Firebase Authentication, Cloud Firestore (multi-tenant security rules), Firebase Cloud Messaging (FCM)
- **Media Storage:** Cloudinary (unsigned direct uploads with client-side compression)
- **Hosting & Serverless Functions:** Vercel (`api/` serverless routes with `firebase-admin` & Nodemailer)

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/shad2003/us-multi-tenant-sync-pwa.git
   cd us-multi-tenant-sync-pwa
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase, Cloudinary, and (for serverless API routes) Vercel/SMTP values:
   ```bash
   cp .env.example .env
   ```
   *(You can also run `npm run dev` without `.env` values to explore the app in local preview mode backed by `localStorage`.)*

3. **Update the service worker config (for FCM background alerts):**
   Replace the placeholder values in `public/firebase-messaging-sw.js` with your Firebase Web App config.

4. **Publish Firestore Security Rules:**
   Deploy or paste `firestore.rules` into **Firebase Console → Build → Firestore Database → Rules**.

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Build for production:**
   ```bash
   npm run build
   ```

See [SETUP.md](./SETUP.md) for detailed Firebase, Cloudinary, FCM, and Vercel deployment instructions.
