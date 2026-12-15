# ReturnLoop

Ride sharing around Kochi.

- **Get a Ride**: pick two Kochi locations and see the shortest route and distance. Your recent rides are listed below the form.
- **Pooling**: offer a pool with a date and number of seats, search upcoming pools by route, join or leave someone's pool, and delete your own.
- Log in is needed to book, post or join. Anyone can browse pools.

Built with **Next.js** (pages and server code, written in TypeScript) and
**Supabase** (database and user login). The original Flask version is kept in
[`legacy-flask/`](legacy-flask/) for reference.

## First-time setup

You need [Node.js](https://nodejs.org) 20 or newer and a free
[Supabase](https://supabase.com) account.

1. **Create a Supabase project.** On supabase.com click *New project*, give it a
   name and a database password (save it somewhere), and wait a minute for it
   to start.
2. **Create the tables.** In your project open *SQL Editor* → *New query*,
   paste in everything from [`supabase/schema.sql`](supabase/schema.sql), and
   click *Run*. You should see "Success. No rows returned".
   If you update the code later, run the file again: it only adds what is
   missing and keeps your data.
3. **Tell Supabase where the app lives.** Open *Authentication* → *URL
   Configuration*. Set *Site URL* to `http://localhost:3000` and add
   `http://localhost:3000/auth/callback` under *Redirect URLs*.
4. **Copy your keys.** Copy `.env.example` to a new file named `.env.local`.
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`: from *Project Settings* → *Data API* (Project URL)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from *Project Settings* → *API Keys*
     (the **publishable** key, starting `sb_publishable_`; older projects call it the *anon* key)

   Never put the *secret* / *service_role* key in this file.
5. **Run it.**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

When you sign up, Supabase emails you a confirmation link before you can log
in. To skip that while testing, turn off *Authentication* → *Sign In /
Providers* → *Email* → *Confirm email*.

## How the code is organised

| Path | What it is |
| --- | --- |
| `app/layout.tsx` | Nav bar and footer shared by every page |
| `app/page.tsx` | Home page |
| `app/login`, `app/signup` | Login and signup pages |
| `app/auth/actions.ts` | Server code for signup, login and logout |
| `app/auth/callback/route.ts` | Where the email confirmation link lands |
| `app/get_ride` | "Get a Ride" page (`page.tsx`) and its form handler (`actions.ts`) |
| `app/pooling` | "Pooling" page and its form handler |
| `app/globals.css` | Styles (same as the Flask version) |
| `lib/supabase/server.ts` | Connects to Supabase and finds the logged-in user |
| `lib/routes.ts` | Kochi map and Dijkstra shortest-route code |
| `lib/dates.ts` | Date helpers (Kochi time zone) |
| `components/` | Small pieces reused on several pages |
| `proxy.ts` | Keeps users logged in between page loads |
| `supabase/schema.sql` | Database tables and security rules |

In Next.js, each folder under `app/` is a URL: `app/pooling/page.tsx` is the
page at `/pooling`. Files starting with `"use server"` run only on the server,
so they can safely talk to the database.

## Deploying

Push to GitHub, import the repo on [Vercel](https://vercel.com), and add the
two `NEXT_PUBLIC_SUPABASE_*` values as environment variables. Then add your
Vercel URL (and `<your-url>/auth/callback`) to Supabase's URL Configuration
from step 3.
