# zk0-web

Public site for [zk0.bot](https://zk0.bot): Next.js App Router, stock Postgres 16+ (`pg` + `dbmate`), and Resend on `send.zk0.bot`.

This repository is the web application only (app, SQL migrations, tests, and web assets). Training software and 3T OODA tooling live in [zk0bot/zk0](https://github.com/zk0bot/zk0); active 3T OODA assets & live bench status live in [zk0bot/3t-ooda-assets](https://huggingface.co/datasets/zk0bot/3t-ooda-assets). Full cross-org guide: [docs/REPO_MAP.md](https://github.com/zk0bot/zk0/blob/main/docs/REPO_MAP.md).

## Setup

```bash
cp .env.example .env
# Point DATABASE_URL at a dedicated Postgres 16+ database (not shared with pirin.ai).
npm install
dbmate --migrations-dir db/migrations up
npm run dev
```

`EMAIL_MODE=mock` (default) records newsletter mail in memory. Set `EMAIL_MODE=live` and `RESEND_API_KEY` to send from `updates@send.zk0.bot`.

## Scripts

- `npm test` — Vitest + v8 coverage (`src/lib/` and `src/app/api/`)
- `npm run build` / `npm start`
- `npm run test:parity` — legacy URL 200 / single-hop 308 checks
- `npm run test:e2e` — Playwright

## Newsletter

Homepage `#subscribe` posts `{ email, website }` to `POST /api/newsletter`. Confirm and unsubscribe are POST-only so mail scanners cannot mutate the database with GET.
