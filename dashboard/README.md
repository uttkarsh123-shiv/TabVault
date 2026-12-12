# TabVault Dashboard

The dashboard is a Next.js app for signing in and managing saved tab sessions.
It provides Supabase email/password sign-up and sign-in, a protected dashboard,
and a list of the signed-in user's saved collections.

Before using saved sessions, apply
`supabase/migrations/20261212165000_create_sessions.sql` to the Supabase
project using the SQL Editor. The migration enables Row Level Security and
limits access to the authenticated owner.

## Local setup

1. Create a Supabase project and enable the Email provider under Authentication.
2. Install dependencies from the repository root:

   ```powershell
   npm install --prefix dashboard
   ```

3. Copy `.env.example` to `.env.local` inside this directory, then set the
   Supabase project URL and publishable key.
4. In Supabase Authentication URL Configuration, set the site URL to
   `http://localhost:3000` and add `http://localhost:3000/dashboard` as a
   redirect URL. Add your deployed dashboard URL ending in `/dashboard` before
   using email confirmation on the hosted app.
5. Start the dashboard:

   ```powershell
   npm --prefix dashboard run dev
   ```

Open `http://localhost:3000`. If email confirmation is enabled, confirm the
link sent to the address used during sign-up before signing in.

## Validation and deployment

Run `npm --prefix dashboard run lint` and `npm --prefix dashboard run build`.
For Vercel, set `dashboard/` as the project root and configure
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the
project environment.

The publishable key is intended for browser use. Never put a Supabase
service-role key in this app. Session data will require owner-scoped Row Level
Security policies before CRUD is added.
