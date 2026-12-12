# TabVault

TabVault is a Chrome Manifest V3 extension with a Next.js web dashboard planned
for managing saved sessions. The extension popup currently shows open tabs and
supports Supabase email/password authentication.

## Stack

- React and TypeScript for the extension popup.
- Vite and CRXJS for local development and extension packaging.
- Supabase Auth is used by the extension; the dashboard uses the same Supabase
  project and account credentials.
- Tab capture, session storage/CRUD, restore, synchronization, and summarization
  are not implemented yet.

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_PUBLISHABLE_KEY` to the same Supabase project values used by
   the dashboard. Optionally set `VITE_DASHBOARD_URL` to its hosted URL; it
   defaults to `http://localhost:3000`.
3. Run `npm run dev` for the Vite development server or `npm run build` to
   create the extension in `dist`.
4. In Chrome, open `chrome://extensions`, enable Developer mode, and choose
   **Load unpacked** to load the `dist` folder.

The popup requests Chrome's `tabs` permission to display tab titles, addresses,
and favicons, plus access to Supabase for authentication. Sign in separately in
the extension and dashboard with the same account. Their saved-session data is
not synchronized yet. Only public client configuration belongs in the
extension; never add a Supabase service-role key here.

## Project layout

- `manifest.json`: Chrome extension metadata and entry points.
- `popup/index.html`: HTML entry point for the browser-action popup.
- `src/popup/`: React popup, tab list, and email/password auth panel.
- `src/background/`: Placeholder Manifest V3 service worker.
- `src/lib/supabase.ts`: Supabase browser client and dashboard URL configuration.
- `supabase/functions/summarize/`: Placeholder for a future Edge Function.
- `folders.txt`: Compact tree of the scaffold and the purpose of each file.
