# Prerequisites checklist

Things **you** (the owner) do outside the code. Each item names the plan that needs it. Tick them off as you go.

Legend: ✅ already done (checked on this machine on 2026-12-14) · ⬜ to do

## Before Plan 1 — Foundation

| | Task | Why | Time |
|---|---|---|---|
| ✅ | Node.js ≥ 20 (you have **v22.12.0**) and npm (**10.9.0**) | runs Next.js | — |
| ✅ | Git (**2.51**) | every step is committed and can be undone | — |
| ✅ | Docker Desktop (**29.3**) | runs Supabase locally for development and tests | — |
| ⬜ | **Start Docker Desktop** and keep it running while we build | `npx supabase start` needs it | 1 min |
| ⬜ | Decide your **admin email** (the one you'll sign in with) | goes into `ADMIN_EMAILS` in `.env.local` | 1 min |

Nothing else is needed for Plan 1. Local Supabase supplies its own keys, and Plan 1 Task 4 writes `.env.local` for you.

## Before Plan 2

- Plan 2 task 1: host header (Dashboard link + Sign out) on every host page. Spec 01 requires sign-out to be available everywhere; today only /dashboard has it.

## Before first `db push` (and Plan 3)

| | Task | Why | Time |
|---|---|---|---|
| ⬜ | Raise the hosted **anonymous sign-in rate limit** (Authentication → Rate Limits) | the default 30/h/IP throttles a class on shared Wi-Fi | 1 min |
| ⬜ | Confirm the hosted **email OTP length is 6** | the sign-in form asks for 6 digits | 1 min |
| ⬜ | Paste the email template **subjects** as well as the bodies | the template files carry both | 2 min |
| ⬜ | **Never run `supabase config push`** with this `config.jsonc` | its local 1000/h rate limits would go to production | — |
| ⬜ | Fold the schema hardening into the unpushed migrations before the first push: `\s` trimming checks, `update of name, owner_id` on `topics_private_name_check`, a pinned `search_path` on the trigger functions, FK indexes, `(select auth.uid())` / `(select public.is_host())` wrapping in policies, and `revoke all` on the game tables from anon and authenticated | pushed migrations are hard to change | 30 min |

## Before Plan 3 — Live game with friends over the internet

Local testing in several browser tabs works without these. **Playing with friends on their own phones** needs the site online:

| | Task | Why | Time |
|---|---|---|---|
| ⬜ | Create a free **Supabase** account and a project (pick the region nearest you and your friends) | hosted database, auth, realtime | 5 min |
| ⬜ | Supabase dashboard → **Authentication → Sign In / Providers**: turn on **Anonymous sign-ins** | guests join without accounts | 1 min |
| ⬜ | Supabase dashboard → **Authentication → URL Configuration**: set Site URL to your Vercel URL, and add `https://<your-site>/auth/confirm` as a redirect URL | magic links point to your site | 2 min |
| ⬜ | Supabase dashboard → **Authentication → Email Templates**: paste the "Magic Link" and "Confirm signup" templates from `supabase/templates/` (made in Plan 1) | the email shows both the link and the 6-digit code | 3 min |
| ⬜ | Create a free **Vercel** account and import the project from GitHub (or deploy with the Vercel CLI) | hosts the website | 10 min |
| ⬜ | Vercel → Project → **Environment Variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS` (values from Supabase → Project Settings → API) | connects the site to the database | 5 min |
| ⬜ | Push the database schema to the hosted project: `npx supabase link` then `npx supabase db push` | creates the tables online | 5 min |

**Never paste keys into chat.** Put them in `.env.local` (local) or Vercel's settings (online). The service-role key is a master key.

## Before Plan 4 — AI import

| | Task | Why | Time |
|---|---|---|---|
| ⬜ | Create a **Claude Console** account at platform.claude.com and add a few dollars of prepaid credit | pay-as-you-go API usage | 5 min |
| ⬜ | Console → set a **monthly spend limit** (e.g. $10) | backstop against surprise bills | 1 min |
| ⬜ | **Local dev:** run `ant auth login` (browser sign-in, no key to copy), or put `ANTHROPIC_API_KEY=…` in `.env.local` | the AI import calls Claude | 2 min |
| ⬜ | **Production:** create an API key in the Console → add `ANTHROPIC_API_KEY` to Vercel's environment variables | the deployed site calls Claude | 2 min |

> If Claude Code warns that its own `/login` is expiring or has ended, run `/login` before going on. Otherwise Claude Code can switch to the `ant auth login` sign-in without asking, which sends the conversation to your Console organization and bills it there.

## Before public launch (anyone can sign up)

| | Task | Why | Time |
|---|---|---|---|
| ⬜ | Sign up for a transactional email provider with a free tier and get its **SMTP** details | Supabase's built-in email is rate-limited; magic links stop arriving with real sign-ups | 15 min |
| ⬜ | Supabase → **Authentication → SMTP Settings**: enter those details | sends sign-in emails reliably | 5 min |
| ⬜ | Create a free **Cloudflare Turnstile** widget (site key + secret key) | CAPTCHA against bots and throwaway accounts | 10 min |
| ⬜ | Supabase → **Authentication → Attack Protection**: enable CAPTCHA with the Turnstile secret, and give the site key for the app (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) | required by spec 01 before public deploy; the app-side widget is a small pre-launch task | 5 min |
| ⬜ | Read `/privacy` and check it matches reality | open sign-up collects emails and documents | 5 min |
| ⬜ | Add `.superpowers/` to `.gitignore` if it isn't there (Plan 1 Task 1 does this) | design mockups stay out of the repo | — |

## Later (out of scope for now)

- Payment gateway to raise the 3-import limit.
- Supabase Pro (~$25/month) if the free plan's idle pause gets annoying.
