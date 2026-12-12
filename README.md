# TabVault

TabVault is a Chrome Manifest V3 extension. Its popup currently shows the
browser's open tabs as a read-only list; session capture, restore, authentication,
synchronization, and summarization are not implemented yet.

## Stack

- React and TypeScript for the extension popup.
- Vite and CRXJS for local development and extension packaging.
- Supabase is the planned BaaS: Postgres, Auth, and Edge Functions.
- The Supabase client and Edge Function files remain placeholders.

## Getting started

1. Install dependencies with `npm install`.
2. Run `npm run dev` for the Vite development server.
3. Run `npm run build` to create the extension in `dist`.
4. In Chrome, open `chrome://extensions`, enable Developer mode, and choose
   **Load unpacked** to load the `dist` folder.

The popup requests Chrome's `tabs` permission so it can display tab titles,
addresses, and favicons. Copy `.env.example` to `.env.local` when Supabase
configuration is added. Only public client configuration belongs in the
extension; never add a Supabase service-role key here.

## Project layout

- `manifest.json`: Chrome extension metadata and entry points.
- `popup/index.html`: HTML entry point for the browser-action popup.
- `src/popup/`: React popup that reads and displays currently open tabs.
- `src/background/`: Placeholder Manifest V3 service worker.
- `src/lib/`: Placeholder for the future Supabase client.
- `supabase/functions/summarize/`: Placeholder for a future Edge Function.
- `folders.txt`: Compact tree of the scaffold and the purpose of each file.
