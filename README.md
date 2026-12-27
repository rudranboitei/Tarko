# Mate Pachara
A daily Odisha quiz where each score counts for the player's district.

Next.js 16, TypeScript, Tailwind v4, shadcn-style components on Base UI, Supabase, Zod, React Hook Form. Node 22 recommended.

## 1. Set up Supabase (once)
1. **SQL Editor** → New query → paste all of `supabase/setup.sql` → Run. Then do the same with `supabase/questions_bank.sql`. Both are safe to run again.
   Then run `supabase/speed.sql`, `supabase/tarko.sql` and `supabase/timer.sql`, in that order. All are safe to run again.
   **Without `timer.sql` the daily quiz has no time limit.**
   Last, run `supabase/onboarding.sql`. The app needs it.
2. **Authentication → Providers → Google**: enable, paste the Google client ID and secret.
3. **Authentication → URL Configuration**: add `http://localhost:3000/**` under **Redirect URLs**.
   Supabase sends people back to the **Site URL** if the redirect target is not in Redirect URLs,
   so keep `http://localhost:3000/**` there even after adding your live domain.
   In Google Cloud, the OAuth client's redirect URI is `https://<project>.supabase.co/auth/v1/callback`.

## 2. Run it
Put your `.env.local` next to this file (see `.env.example`), set `ADMIN_EMAILS` to your Google email, then:

    npm install
    npm run dev          # http://localhost:3000

## 3. Check it
Sign in → fill your details → Play → finish → share card → Challenges → Ranking. With your admin email, open `/admin` to add questions and review reports.
The daily set is built from approved questions when the first player of the day starts.

## 4. Deploy (Vercel)
1. Push the folder to a private GitHub repository (`.env.local` is ignored) and import it in Vercel.
2. Add every value from `.env.local` under Settings → Environment Variables. See **Domain and SEO** below for `NEXT_PUBLIC_SITE_URL`.
3. In Supabase → **Authentication → URL Configuration**, set **Site URL** to the live address
   and keep both `http://localhost:3000/**` and `https://<your-domain>/**` under **Redirect URLs**,
   then redeploy. Without `http://localhost:3000/**` in Redirect URLs, local sign-in falls back to Site URL (production).

## Checks
    npm run typecheck && npm run lint && npm test && npm run build
    ./scripts/test-db.sh     # optional: security and challenge rules, needs a local Postgres

## Domain and SEO
- **One place for the name and domain: `src/lib/site.ts`.** Canonical links, sitemap, robots.txt, share previews, app manifest and structured data read from it.
- `NEXT_PUBLIC_SITE_URL` overrides the domain. While the site runs on another address, set it to that address and redeploy.
  Once `matepachara.fun` is connected, remove it (or set it to `https://matepachara.fun`), redeploy, and update the Supabase **Site URL** and Redirect URLs.
- Then add the site in [Google Search Console](https://search.google.com/search-console), paste the verification code into `SITE.googleVerification`,
  redeploy, and submit `/sitemap.xml`.
- Search pages: `/odisha-gk`, `/odisha-gk/[topic]`, `/odia-quiz`, `/districts`, `/districts/[district]`. A district page is indexed only when
  there are at least 2 questions about that district.
- Share pictures are in `public/og/` (1200×630).

## District challenges
- Any player with a name and district can challenge another district for 5 or 7 days, at most 2 a day. It starts at once.
- Only one open challenge per pair of districts.
- A player's daily quiz score counts once per day, if finished after the challenge began and by 12:30 am.
- Each player is locked to the first district they score for in that challenge.
- Winner: higher average of all counted daily scores (2 decimals). Both sides need 5 different players.
- Results freeze on the first visit after 12:30 am following the last day.
- Top Player: best single-day score in that challenge, faster time breaking ties.

## Look and sound
- Design: aqua screens, black sheets, pill buttons, a glass tab bar, Outfit type.
- Tailwind CSS v4 only. `src/app/globals.css` holds theme tokens (colours, font, animations) and no custom classes.
- Reusable shadcn-style pieces are in `src/components/ui/` (button, card, field, tabs, dialog and more); `components.json` is set up for the shadcn CLI.
- Page building blocks are in `src/components/shared/`; header, tab bar and footer are in `src/components/layout/`.
- Tick dial: `src/components/dial.tsx` (countdown, quiz clock, accuracy). Practice topic pad: `src/components/topic-pad.tsx`.
- Logo and mascot: `src/lib/brand.ts`. App icons: `public/icons/` and `src/app/icon.svg`. Line icons: `src/components/icons.tsx`. Confetti: `src/components/art.tsx`.
- Sounds are generated in the browser (`src/lib/sound.ts`), so there are no audio files. The header button mutes them.
- Faces: `src/lib/face.ts`. A saved face is uploaded as the player's profile photo, so no database change is needed.

## How it behaves
- Browsers have no table access. The server checks answers and computes scores.
- A daily set has 10 questions, never-used ones first.
- Reports need an answered question and only go to the admin, who hides or deletes.
- Daily time runs from start to last answer, including any break.
- The daily quiz gives 15 seconds per question, checked by the database, with 3 extra seconds for slow networks. A late answer counts as wrong,
  and reloading or leaving does not reset the clock. Practice and the free trial have no timer. To change the limit, edit `question_limit()` in
  `supabase/timer.sql`, run the file again, and set `RANKED_SECONDS` in `src/lib/rounds.ts` to match (some page text also says 15, including
  translations in `src/lib/odia.ts`).
- Practice shows answers, so every question in today's ranked set is left out of practice and current affairs.
- Card pictures (`/api/cards/…`) are public to anyone who has the link.

## Not included
Cloudflare Turnstile (optional in the spec), and the "later" list: lifelines, speed round, map, weekly report,
more voice lines, Odia. Offline use only shows an "offline" page.

## Speed
- Keep Supabase in Mumbai (ap-south-1). `vercel.json` runs the server in Mumbai (`bom1`).
- Supabase → Project Settings → JWT Keys: switch to an asymmetric (ECC) signing key, so sign-in checks need no network call.
- Judge speed with `npm run build && npm start`. `npm run dev` compiles each page on first visit and is much slower.

## Features added

- **Free trial**: guests play 10 practice questions at `/quiz/trial`; sign-in is asked only for a ranked score.
- **Onboarding**: `/welcome` collects name, picture (Google, upload or cartoon face) and district.
- **Odia**: the ଓ button switches language. Add new strings to `src/lib/odia.ts`.
- **District map and titles**: `/map`; thresholds are in `src/lib/titles.ts`.
- **Themed weeks**: dates are in `src/lib/themes.ts`; add next year's there.
- **Bulk add**: Admin → Bulk add. Paste questions in the `Q: / A: / W:` format.

### One database step

Run `supabase/odia.sql` once in the Supabase SQL editor to store Odia questions.
- **Daily popup**: on the home page, yesterday’s champion, or a streak warning after 5 pm. Each shows once a day, to signed-in players. See `src/components/daily-popup.tsx`.
- **Public profiles**: `/players/[id]`, for signed-in players, with a "Hide my profile" switch and report button. Run `supabase/players.sql` once.
- **After the daily quiz**: answer review and a countdown to the next quiz.
