# Learnmaxxing

Live multiplayer quiz site (Next.js + Supabase).

## Setup

1. Install and start Docker Desktop.
2. `npm i`
3. `npm run db:start`
4. Create `.env.local` from `npx supabase status -o env`, mapping it to the names in `.env.example`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Set `ADMIN_EMAILS` to your email.
5. `npm run dev` and open http://localhost:3000

Local sign-in emails appear in Mailpit at http://127.0.0.1:54324.

## Tests

- `npm test` unit tests
- `npm run test:db` database tests
- `npm run test:e2e` end-to-end tests (needs the local Supabase running)
- `npm run build` production build

Owner prerequisites: [docs/plans/00-prerequisites.md](docs/plans/00-prerequisites.md)
