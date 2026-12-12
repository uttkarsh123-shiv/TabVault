# TabVault

TabVault pairs a Chrome extension for capturing browser tabs with a hosted
dashboard for managing saved sessions.

## Current status

- The dashboard is a separate Next.js app in `dashboard/`.
- Supabase email/password sign-up and sign-in are implemented, along with a
  protected dashboard shell.
- Saved-session storage and CRUD operations are not implemented yet.
- The extension and dashboard will use Supabase as their shared backend.

## Run the dashboard

1. Install its dependencies with `npm install --prefix dashboard`.
2. Copy `dashboard/.env.example` to `dashboard/.env.local` and add your
   Supabase project URL and publishable key.
3. Configure `http://localhost:3000` and `http://localhost:3000/dashboard` in
   the Supabase project's Auth URL settings.
4. Start it with `npm --prefix dashboard run dev`.

The dashboard can be deployed to Vercel with `dashboard/` as the project root.
See [dashboard/README.md](./dashboard/README.md) for deployment and auth
configuration details. Never expose a Supabase service-role key in the browser.
