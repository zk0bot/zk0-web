# zk0-web

Public site for [zk0.bot](https://zk0.bot): Next.js App Router, stock Postgres 16+ (`pg` + `dbmate`), and Resend on `send.zk0.bot`.

This repository is the web application only (app, SQL migrations, tests, and web assets). Training software and 3T OODA tooling live in [zk0bot/zk0](https://github.com/zk0bot/zk0); decoupled TX-101 hardware design lives in [zk0bot/tx-101](https://github.com/zk0bot/tx-101). On Hugging Face ([huggingface.co/zk0bot](https://huggingface.co/zk0bot)): active 3T OODA assets & live bench status live in [zk0bot/3t-ooda-assets](https://huggingface.co/datasets/zk0bot/3t-ooda-assets) (`sim-only` / `internal-bench`; historical archive: [zk0bot/so101-popos-community-v3](https://huggingface.co/datasets/zk0bot/so101-popos-community-v3)); collections: [3T OODA Loop & Asset Index](https://huggingface.co/collections/zk0bot/zk0-3t-ooda-loop-and-asset-index-6b343e24daaf55866fc4dfd4), [Simulation Assets](https://huggingface.co/collections/zk0bot/zk0-simulation-assets), [Certified Real-World Episodes](https://huggingface.co/collections/zk0bot/zk0-certified-real-world-episodes-6b172171ed8b98cd7d928b92), and [Harness Records & Metadata](https://huggingface.co/collections/zk0bot/zk0-harness-records-and-metadata-6b172172607c3c0b24abd1ec); models: [ivelin/zk0-smolvla-fl](https://huggingface.co/ivelin/zk0-smolvla-fl) and [zk0bot/models](https://huggingface.co/zk0bot/models). Neither `sim-only` assets nor `internal-bench` status establishes real-world validation. Cross-org navigation map: [docs/REPO_MAP.md](https://github.com/zk0bot/zk0/blob/main/docs/REPO_MAP.md) (resolves once `zk0bot/zk0#185` merges).

## Setup

```bash
cp .env.example .env
# Point DATABASE_URL at a dedicated Postgres 16+ database (not shared with other apps).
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
