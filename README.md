# SalonBook Client

[![How it works](https://www.gitskins.com/api/badge/diagram?repo=tniha10/salonbook-client)](https://www.gitskins.com/tniha10/salonbook-client)

Next.js frontend for SalonBook, an appointment booking platform for a hair and beauty salon.

- **Live website:** https://salonbook-client-silk.vercel.app/
- **Client repository:** https://github.com/tniha10/salonbook-client
- **Server repository:** https://github.com/tniha10/salonbook-server

## Features

- Responsive public home and service browsing pages
- Search, category filter and price sorting
- Email/password and Google sign-in with Better Auth
- Protected service details and appointment booking
- Customer dashboard: overview, appointments, payment history, profile
- Admin dashboard: overview, services, appointments, users, transactions, profile
- Stripe Checkout redirect with read-only payment success page
- Reusable cards, badges, loading states, toasts and confirmation dialogs
- Role checks and blocked-account redirects

## Tech stack

- Next.js 15 (App Router)
- React 19
- Better Auth with MongoDB adapter and JWT plugin
- Plain CSS with the SalonBook palette colors and intentional shades
- Node.js 18.18 or later

## Project structure

```text
src/
  app/                 # Pages and layouts
  components/          # Reusable UI components
  hooks/               # Auth guard
  lib/                 # Auth client, API helper, constants, formatters
scripts/
  create-admin.ts      # Secure first-admin creation script
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file from `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell, use `copy .env.example .env.local` instead.

   Set these variables locally:

   - `MONGODB_URI` - your MongoDB connection string
   - `MONGODB_DB_NAME` - database name
   - `BETTER_AUTH_SECRET` - a long random secret
   - `BETTER_AUTH_URL` - full client origin
   - `GOOGLE_CLIENT_ID` - Google OAuth client ID
   - `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
   - `ADMIN_SETUP_KEY` - private key used only by the admin creation script
   - `NEXT_PUBLIC_API_URL` - base URL of the Express server

   Use the exact same `MONGODB_URI` and `MONGODB_DB_NAME` values in both projects; the client's Better Auth/admin script and the server API read and write the same database.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

Never commit `.env.local` or any real key. Only `.env.example` is tracked.

## First admin account

Public sign-up always creates customers. After the server is configured, create the first admin with:

```bash
npm run create-admin -- <email> <STRONG_PASSWORD> <ADMIN_SETUP_KEY>
```

Use a strong password and the same `ADMIN_SETUP_KEY` value from your local environment. Replace all `<...>` placeholders before running the command.

## Available scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint through `next lint` (prints a Next.js 15 deprecation warning) |
| `npm run create-admin -- ...` | Create the first admin account |

## OAuth and payment callbacks

- Google OAuth callback: `<BETTER_AUTH_URL>/api/auth/callback/google`
- Stripe success URL: `<CLIENT_URL>/payment/success?session_id={CHECKOUT_SESSION_ID}`
- Stripe cancel URL: `<CLIENT_URL>/payment/cancel?appointment_id=<appointmentId>`

`CLIENT_URL` is configured in the server project.

## Deployment

This project is ready to deploy on Vercel or any Node-compatible Next.js host.

1. Import this folder as its own project/repository.
2. Add every variable from `.env.example` in the host's environment settings.
3. Set `BETTER_AUTH_URL` to the deployed client origin.
4. Set `NEXT_PUBLIC_API_URL` to the deployed server origin.
5. Add the deployed Google callback URL to Google Cloud Console.
6. Make sure the server's `CLIENT_URL` points back to this deployed client.
7. Rebuild after changing environment variables and verify sign-in, booking, admin access, uploads and payment redirects.

## Notes

- The public service pages read live data from the API. Run the server seed script before testing them.
- Production builds can run before host env vars are set, but `npm start`/deployment requires `MONGODB_URI`, `BETTER_AUTH_SECRET` and `NEXT_PUBLIC_API_URL`.
- The payment success page only reads Stripe session information. Only the verified server webhook can mark an appointment as paid.
- Database values stay lowercase (`active`, `pending`, `unpaid`); the UI displays capitalized labels.
- Better Auth is configured to generate string IDs so the Express API and admin script can query the `users` collection consistently. Do not change this after creating users.
