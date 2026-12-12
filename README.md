<p align="center">
  <img src="./app/icon.png" alt="Tahiry logo" width="88" height="88" />
</p>

<h1 align="center">Tahiry</h1>

<p align="center">
  <em>Just an app for brokies (or not).</em><br />
  Track what comes in, what goes out, and which account is quietly funding your lifestyle.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.3-000?logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white" />
</p>

---

Tahiry is a personal finance tracker for people who want the useful numbers without the finance-app theatre. Log income and expenses, split them across accounts, move money between accounts, and see where the month actually went.

No bank connections. No subscriptions. No unsolicited advice about lattes. Just your data, your accounts, and a weekly email that tells the truth.

## Features

### Overview

- Lifetime balance, total income and total expenses across every account.
- A balance card per account, updated from every movement.
- A seven-day cash flow chart (income vs. expenses), built with Recharts.
- Latest movements with page-size control and pagination.

### Expenses and incomes

- Create, edit and delete money movements.
- Attach a category, an account, an optional description and a date (`logged_for`).
- Filter by movement type, category, account and date range.
- Paginated API and UI (`page`, `page_size` up to 100).
- Amounts are stored as `decimal(10, 2)` and exchanged as strings, so `0.1 + 0.2` does not become your problem.

Dedicated `/expenses` and `/incomes` pages show the same workspace, pre-filtered to one movement type.

### Accounts and transfers

- Each user starts with a default `cash` account created during registration.
- Create, rename and delete accounts. Names are unique per user, case-insensitively, and you must keep at least one account.
- Each account has a detail page showing its balance, income, expenses and movements.
- Transfer money between your own accounts. The source account must have sufficient funds, and source and destination must differ.
- A transfer is stored as a single `TRANSFERT` movement with `id_account_source` and `id_account` (destination). It increases the destination balance and decreases the source balance.

### Categories

- Separate `EXPENSE` and `INCOME` categories.
- Create, rename, retype and delete categories.
- Deleting a category does not delete its movements; those movements become uncategorised.

### Settings

- Update your username and display currency.
- Change your email address with password confirmation and a confirmation link.
- Configure a weekly email summary (one per user): day of the week plus time.
- Export your movements as an Excel (`.xlsx`) file, optionally limited to a date range.

### Interface

- Responsive header with desktop icons and a mobile menu.
- Dark and light themes, persisted in `localStorage` and applied before hydration.
- Loading skeletons, inline validation errors, empty states and retry actions throughout.

## How balances work

Every account balance is derived, never stored:

```text
account balance = income − expenses + transfers in − transfers out
```

| Movement                 | Effect on the account                        |
| ------------------------ | -------------------------------------------- |
| `INCOME`                 | Increases the destination account balance    |
| `EXPENSE`                | Decreases the destination account balance    |
| `TRANSFERT` (destination) | Increases the destination account balance    |
| `TRANSFERT` (source)     | Decreases the source account balance         |

Income and expenses with no account attached still count towards the global balance and global totals, but not towards any account card.

> [!NOTE]
> The enum value is spelled `TRANSFERT`, not `TRANSFER`. That spelling is part of the database enum and the API contract.

## Authentication

Authentication is handled by the Nest API with stateless bearer JWTs (HS256, 7 days).

1. `POST /api/auth/register` and `POST /api/auth/login` return `{ user, token }`.
2. `authenticate()` in `features/auth/api/authenticate.ts` stores the token in `localStorage` under `tahiry.auth-token`.
3. `apiFetch` in `libs/api-client.ts` sends `Authorization: Bearer <token>` on every request. A `401` on an authenticated request clears the stored token.
4. `AuthGate` (`features/auth/components/auth-gate.tsx`) validates the token with `GET /api/auth/me` before rendering protected pages, and redirects to `/login`. Signed-in users opening `/login` are sent to `/dashboard`.
5. Logout calls `POST /api/auth/logout` and clears the stored token.

Password reset and email change confirmation links point at the Nest API, which redirects into this app using `FRONTEND_URL`. The public `/password-change` and `/email-change` pages don't require a session.

> [!NOTE]
> A token in `localStorage` can be read by any script running on the page, so keep third-party scripts out of the app.
## Rate limiting

Rate limiting now lives in the Nest API. See the policy table and key rules in [`tahiry-nest/AGENTS.md`](../tahiry-nest/AGENTS.md) and `src/auth/rate-limit/rate-limit.policies.ts`. The cron endpoint is excluded: it is protected by the `CRON_SECRET` bearer token.
## Weekly email summary

Users can opt into a weekly recap from `/settings`: pick a day (Monday-based) and a time in their local timezone. The settings UI converts that to UTC before saving, and converts it back for display. The scheduler works entirely in UTC.

`GET /api/cron/weekly-email` is called by Vercel Cron every day at `00:00` UTC (`vercel.json`). For every reminder whose `day_of_week` matches the current UTC day, it:

1. Loads the last seven days of income and expenses (`logged_for`).
2. Computes daily totals, weekly income/expense totals, and the top three income and expense categories.
3. Sends an HTML email through Resend with `scheduledAt` set to the user's configured time, and returns `{ matched, scheduled, failed }`.

The endpoint requires `Authorization: Bearer $CRON_SECRET` and returns `401` otherwise. Vercel Cron sends that header automatically when `CRON_SECRET` is configured.

## Excel export

`POST /api/exports` accepts an optional body:

```json
{ "from": "2026-01-01", "to": "2026-01-31" }
```

It returns `money-movements.xlsx` with title, category, account, amount, type and date columns, plus summary rows for total money moved, total expenses and total income. Transfers are rendered as `Source → Destination`. The settings page exposes the same export with optional dates.

## Tech stack

| Layer          | Choice                                                        |
| -------------- | ------------------------------------------------------------- |
| Framework      | Next.js 16.3 (App Router)                                     |
| UI             | React 19, Tailwind CSS 4, Recharts                            |
| Language       | TypeScript 5 (strict)                                         |
| Data           | PostgreSQL, Prisma 7 with the `@prisma/adapter-pg` driver     |
| API            | [`tahiry-nest`](../tahiry-nest) (NestJS, Render), called with bearer tokens |
| Email          | Resend (weekly summary)                                       |
| Deployment     | Vercel (web app and Cron), `@vercel/speed-insights`           |

## Getting started

### Prerequisites

- Node.js 22+ (tested on Node 24; the test suite uses Node's native TypeScript runner)
- PostgreSQL 13+
- A running `tahiry-nest` API (see its README). For local development, start it with `PORT=3001` and keep its default dev CORS origins

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

| Variable         | Required            | Purpose                                                                 |
| ---------------- | ------------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`   | Cron                | PostgreSQL connection string used by Prisma for the weekly email job     |
| `NEXT_PUBLIC_API_URL` | Yes            | Origin of the Nest API the browser calls, e.g. `https://tahiry-nest.onrender.com` |
| `APP_URL`        | Weekly email        | Public origin of this web app, used in the weekly email settings link    |
| `RESEND_API_KEY` | Weekly email        | Resend API key                                                           |
| `EMAIL_FROM`     | Weekly email        | Verified sender address, e.g. `Tahiry <no-reply@example.com>`            |
| `CRON_SECRET`    | Cron                | Bearer secret expected by `/api/cron/weekly-email`                       |

Generate a secret with:

```bash
openssl rand -base64 32
```

> [!WARNING]
> `.env.example` currently spells the cron variable `CRON_SECRETS`. The application reads `CRON_SECRET` (singular); use that name in your `.env` and on Vercel.

Email-dependent endpoints fail at request time if `RESEND_API_KEY` or `EMAIL_FROM` is missing. The rest of the app works without them.

### 3. Set up the database

The SQL scripts in `docs/db/` are the source of truth for the database schema. Apply them in this order:

```bash
psql "$DATABASE_URL" -f docs/db/v1_1__db_init.sql
psql "$DATABASE_URL" -f docs/db/V2_1__account_table.sql
psql "$DATABASE_URL" -f docs/db/V3_1__weekly_reminder_table.sql
psql "$DATABASE_URL" -f docs/db/V4_1_email_change.sql
psql "$DATABASE_URL" -f docs/db/V5_1_forgot_password.sql
```

Then generate the Prisma client:

```bash
npx prisma generate
```

The generated client lives in `prisma/generated/` and is committed. Re-run `npx prisma generate` after changing `prisma/schema.prisma`.

> [!NOTE]
> This project does not use Prisma Migrate. `prisma/schema.prisma` drives the generated client, while the SQL files drive the actual database. `prisma db push` is not recommended because some database check constraints are only expressed in the SQL scripts.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page, then go to `/login`; switch to the register tab to create your first user. A `cash` account is created automatically. Visiting a protected route such as `/dashboard` without a session redirects to `/login`.

### Scripts

| Command         | What it does                                      |
| --------------- | ------------------------------------------------- |
| `npm run dev`   | Start the development server                      |
| `npm run build` | Create a production build                         |
| `npm start`     | Serve the production build                        |
| `npm run lint`  | Run ESLint                                        |
| `node --test`   | Run the unit tests (Node 22+ native TS runner)    |

Tests live next to the code as `*.test.ts` files. There is currently no `test` npm script; the native runner needs no configuration.

## Project structure

```text
.
├── app/                        # Next.js App Router
│   ├── api/cron/weekly-email/  # The only server route left (Vercel Cron)
│   ├── accounts/               # /accounts and /accounts/[accountId]
│   ├── categories/             # /categories
│   ├── dashboard/              # /dashboard
│   ├── email-change/           # /email-change (public result screen)
│   ├── expenses/               # /expenses
│   ├── incomes/                # /incomes
│   ├── login/                  # /login
│   ├── password-change/        # /password-change (public reset screen)
│   ├── robots.ts               # /robots.txt
│   ├── settings/               # /settings
│   ├── layout.tsx              # Fonts, metadata, theme bootstrap, Speed Insights
│   └── page.tsx                # / (public landing hero)
├── components/                 # Cross-feature UI (app header, icons)
├── features/                   # Feature slices
│   ├── accounts/               # api/, components/, hooks/
│   ├── auth/                   # Login/register/reset UI, session guard, API clients
│   ├── categories/
│   ├── dashboard/              # Balance cards, cash-flow chart, movement UI
│   ├── movements/              # Shared expenses/incomes workspace
│   └── settings/               # Profile, email change, reminders, export
├── libs/
│   ├── api-client.ts           # apiFetch: Nest base URL + bearer token storage
│   └── db/prisma.ts            # Prisma client for the weekly email job
├── services/
│   ├── weekly-email.service.ts # Weekly summary scheduling and sending
│   └── weekly-email-summary.ts # Summary HTML/text rendering
├── types/                      # Shared domain and API types
├── prisma/
│   ├── schema.prisma           # Prisma models and enum
│   └── generated/              # Generated Prisma client (committed)
├── docs/db/*.sql               # Database bootstrap scripts
├── prisma.config.ts            # Prisma CLI configuration
├── next.config.ts
└── vercel.json                 # Daily cron definition
```

Pages under `/accounts`, `/categories`, `/dashboard`, `/expenses`, `/incomes` and `/settings` wrap their content in `AuthGate`, which checks the stored token with `GET /api/auth/me` on the Nest API and redirects to `/login` when there is no valid session.

## API

The HTTP API lives in [`tahiry-nest`](../tahiry-nest). The web app calls it with `fetch` through `libs/api-client.ts`, which prefixes `NEXT_PUBLIC_API_URL` and sends the stored bearer token. The only route left in this app is the cron entry point `GET /api/cron/weekly-email`.

The full contract, including request and response schemas, is in [`tahiry-nest/docs/api/api.yaml`](../tahiry-nest/docs/api/api.yaml).

## Database

The Prisma schema defines:

| Model / enum           | Purpose                                                        |
| ---------------------- | -------------------------------------------------------------- |
| `users`                | Account identity, password hash, currency, pending email state |
| `account`              | Named accounts owned by a user                                 |
| `categories`           | `EXPENSE` or `INCOME` categories per user                      |
| `money_movements`      | Income, expense and transfer records with amount and dates     |
| `weekly_reminder`      | One weekly email schedule per user (`day_of_week` 0–6)         |
| `password_reset_token` | Hashed, expiring, single-use reset tokens                      |
| `movement_type`        | `EXPENSE`, `INCOME`, `TRANSFERT`                               |

User-owned rows cascade on user deletion. Money movements keep `id_account` and `id_account_source` for transfers, and `id_category` becomes `NULL` when a category is deleted.

## Deployment

The web app deploys to Vercel. The API is a separate service, [`tahiry-nest`](../tahiry-nest), deployed on Render.

1. Import the repository and set `NEXT_PUBLIC_API_URL` to the Nest origin (`https://tahiry-nest.onrender.com`).
2. Set `DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM` and `CRON_SECRET` in the project environment. The weekly summary email reads the database and sends through Resend, so it still needs both.
3. `vercel.json` registers `GET /api/cron/weekly-email` at `0 0 * * *` (daily at midnight UTC).
4. Run `npx prisma generate` as part of the build if your platform does not do it automatically.

Database migrations are not automated; apply new SQL scripts from `docs/db/` yourself.

## Documentation

- [`docs/api/api.yaml`](./docs/api/api.yaml) — OpenAPI 3.1 specification for every endpoint.
- [`docs/db/`](./docs/db/) — ordered PostgreSQL schema scripts.

## Known rough edges

- The database enum says `TRANSFERT`; the UI and API inherit that spelling.
- `.env.example` uses the wrong cron variable name (`CRON_SECRETS`).
- Tests run through `node --test`, but there is no `npm test` script yet.
- There is no CSRF token or self-service flow for deleting a user account.
