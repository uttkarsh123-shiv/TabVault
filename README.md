# TabVault

TabVault pairs a Chrome Manifest V3 extension for capturing browser tabs with a
Next.js dashboard for managing saved sessions. Both apps use the same Supabase
project and account credentials.

## Current status

- The extension popup displays open tabs and supports email/password
  authentication, and can save the current window as a named collection.
- The dashboard provides email/password authentication and lists saved
  collections with tab titles, exact addresses, favicons, order, and save time.
- Each collection is stored as one row with an ordered JSON tab list.
- Sign in separately in each app; authentication sessions are not shared
  automatically.

## Supabase setup

Apply `supabase/migrations/20261212165000_create_sessions.sql` to your Supabase
project using the SQL Editor before saving collections. The migration creates
the sessions table and restricts access to the signed-in owner with Row Level
Security.

## Run the dashboard

1. Install dashboard dependencies with `npm install --prefix dashboard`.
2. Copy `dashboard/.env.example` to `dashboard/.env.local` and set
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Configure `http://localhost:3000` and `http://localhost:3000/dashboard` in
   the Supabase project's Auth URL settings.
4. Run `npm --prefix dashboard run dev`.

The dashboard can be deployed to Vercel with `dashboard/` as the project root.
See [dashboard/README.md](./dashboard/README.md) for deployment details.

## Run the extension

1. Install extension dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_PUBLISHABLE_KEY` to the same Supabase project values as the
   dashboard.
3. Optionally set `VITE_DASHBOARD_URL` to the hosted dashboard URL; it defaults
   to `http://localhost:3000`.
4. Run `npm run build`. In Chrome or Edge, open the extensions page, enable
   Developer mode, and load the root `dist/` folder as an unpacked extension.

The extension requests the `tabs` permission to read tab titles, addresses, and
favicons, plus host access to the Supabase API. Only publishable client
configuration belongs in browser apps; never add a Supabase service-role key.
