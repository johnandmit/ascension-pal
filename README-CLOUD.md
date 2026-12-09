# Ascension Pal — optional cloud save (Supabase)

The app is still a dependency-free static demo. `supabase-config.js` ships with both values empty, and in that state `cloud.js` exits immediately: no SDK download, no network request, no auth gate. The existing 14-scenario demo suite must stay green with that empty config.

When both values are filled in, the app adds:

- a dark full-screen email sign-in gate on first load, with **Sign in**, **Create account** and **Continue as demo**;
- one row per user in `public.ascension_state`, protected by row-level security;
- a pull of the cloud snapshot on sign-in/sign-up (if a row exists, it replaces the local app key and reloads; if not, the current local snapshot is uploaded);
- a debounced (1500 ms) full-snapshot upsert whenever the app saves to its `ascensionPal.demo.v1` localStorage key;
- a small account badge and **Sign out** control. Signing out removes the local copy and reloads into demo mode; the cloud row remains until you replace or delete it.

The demo path is never blocked: **Continue as demo** dismisses the gate for that tab session.

## Create the free project

1. Go to https://supabase.com and create a free project (any region near New Zealand is fine).
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it. It creates `public.ascension_state`, enables RLS, and adds select/insert/update policies for `auth.uid() = user_id`.
3. Open **Authentication → Sign In / Providers → Email** and turn **Confirm email** off. The demo sign-up flow expects a session immediately; if confirmation stays on, the gate tells the user to confirm by email first.
4. Open **Project Settings → API** and copy:
   - **Project URL** (looks like `https://<project-ref>.supabase.co`)
   - **anon public** key (a long JWT; this key is safe to ship)

## Paste the values

Edit `supabase-config.js` and replace the two empty strings:

```js
window.ASCENSION_SUPABASE = {
  url: "https://<project-ref>.supabase.co",
  anonKey: "<anon public key>",
};
```

Do not use the `service_role` key here. It bypasses RLS and must never be in a static file.

With both values present, the browser loads `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2` and nothing else. With either value missing, it loads nothing.

## Deploy

Serve the repository root as-is (GitHub Pages, Netlify static, Cloudflare Pages, or any static host). There is no build step. Use HTTPS or localhost so the browser keeps the Supabase session reliably; `file://` may block it.

## Verify without a live project

The cloud test uses Playwright route interception: it fakes the config and the supabase-js CDN, then proves the gate appears, sign-in pulls a row, a storage write upserts, and **Continue as demo** hides the gate. No real Supabase calls or accounts are made.

```bash
py -3.11 tests/demo_check.py
```

Expected: 15 of 15 scenarios pass (14 original demo scenarios plus the mocked cloud scenario).

## Data notes

- The snapshot is the same JSON the app already stores in `ascensionPal.demo.v1`; no app feature or data model changed.
- `delete all demo data` in Settings clears the local key only. It does not delete the cloud row; sign in again and the row is pulled back.
- `updated_at` is sent by the client on each upsert. There is no server-side trigger.
