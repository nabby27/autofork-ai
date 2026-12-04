# AutoFork

Turn videos, podcasts and audio recordings into blog posts, threads, newsletters and more.

Built with Next.js (App Router), Better Auth, Prisma 7 + PostgreSQL, Resend and shadcn/ui. Node runs directly on your machine; Docker only runs the databases.

## Requirements

- Node 24 (see `.nvmrc`; with nvm: `nvm use`)
- Docker with Docker Compose (for PostgreSQL)

## Getting started

1. Create the two local environment files described in [Environment variables](#environment-variables): `.env.development.local` and `.env.test.local`.
2. Install dependencies (this also generates the Prisma client):
   ```sh
   npm install
   ```
3. Start the databases, create the tables and the development user:
   ```sh
   npm run db:up
   npm run db:migrate
   npm run db:seed
   ```
4. Start the app on http://localhost:3000:
   ```sh
   npm run dev
   ```
5. Sign in at http://localhost:3000/sign-in with the seeded user: **`dev@autofork.test`** / **`autofork-dev`**.

To run the end-to-end tests, install Chromium for Playwright once:

```sh
npx playwright install --with-deps chromium
```

## Environment variables

Next.js loads `.env.development.local` for `next dev` and `.env.test.local` when `NODE_ENV=test` (Vitest and Playwright). Prisma and the seed read the same files. Both files are gitignored. In production, variables come from the hosting provider.

| Variable | Purpose | Example (development) |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public URL of the app | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection | `postgresql://autofork:autofork@localhost:5432/autofork` |
| `BETTER_AUTH_SECRET` | Secret for signing sessions and tokens (32+ chars). Generate with `openssl rand -base64 32` | — |
| `BETTER_AUTH_URL` | Base URL Better Auth uses for links and callbacks | `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth client (see below) | — |
| `MAILER_DRIVER` | `resend` sends real emails; `filesystem` writes them as JSON files instead | `filesystem` |
| `MAILER_FILESYSTEM_DIR` | Folder used by the `filesystem` mailer | `.mailbox` |
| `RESEND_API_KEY` | Resend API key | — |
| `EMAIL_FROM` | Sender of transactional emails (quote it). Must use a domain verified in Resend (`mail.autofork.ai`); Resend's sandbox sender `onboarding@resend.dev` only delivers to the Resend account owner | `"AutoFork <noreply@mail.autofork.ai>"` |
| `GSHEET_*`, `SLACK_*` | Waitlist lead capture (`/api/lead`). Can be empty locally | — |

### `.env.development.local`

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
DATABASE_URL=postgresql://autofork:autofork@localhost:5432/autofork
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MAILER_DRIVER=filesystem
MAILER_FILESYSTEM_DIR=.mailbox
RESEND_API_KEY=
EMAIL_FROM="AutoFork <noreply@mail.autofork.ai>"
GSHEET_CLIENT_EMAIL=
GSHEET_PRIVATE_KEY=
GSHEET_PROJECT_ID=
GSHEET_SPREADSHEET_ID=
SLACK_BOT_OAUTH_TOKEN=
SLACK_NOTIFY_NEW_LEAD_CHANNEL=
```

With `MAILER_DRIVER=filesystem`, verification and password reset emails land in `.mailbox/` instead of being sent: open the JSON file to get the link.

### `.env.test.local`

Values for the `postgres_test` database, ready to paste. Only `BETTER_AUTH_SECRET` and `RESEND_API_KEY` need your own values. The e2e tests start their own server on port 3100, so they never clash with `npm run dev`.

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3100
DATABASE_URL=postgresql://autofork:autofork@localhost:5433/autofork_test
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3100
GOOGLE_CLIENT_ID=test-google-client-id
GOOGLE_CLIENT_SECRET=test-google-client-secret
MAILER_DRIVER=filesystem
MAILER_FILESYSTEM_DIR=.mailbox-test
# Real Resend API key: required by the ResendMailer integration test
RESEND_API_KEY=
EMAIL_FROM="AutoFork <noreply@mail.autofork.ai>"
GSHEET_CLIENT_EMAIL=
GSHEET_PRIVATE_KEY=
GSHEET_PROJECT_ID=
GSHEET_SPREADSHEET_ID=
SLACK_BOT_OAUTH_TOKEN=
SLACK_NOTIFY_NEW_LEAD_CHANNEL=
```

### Google sign-in

1. In Google Cloud Console, open **Google Auth Platform** for the project and configure it (app name, support email, audience **External**). While the app is in **Testing**, add each Google account that may sign in as a test user.
2. Create an OAuth client of type **Web application**, with the authorized JavaScript origin `<BETTER_AUTH_URL>` and the redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` (locally: `http://localhost:3000` and `http://localhost:3000/api/auth/callback/google`).
3. Put the client id and secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and restart the app.

Users must confirm their email before they can sign in with email and password. Signing in with Google links to an existing account with the same email; Better Auth only links accounts whose email is confirmed, which is why confirmation is required.

### Resend

- Production: verify your sending domain in Resend and set `EMAIL_FROM` to an address on it, with `MAILER_DRIVER=resend`.
- Tests: the `ResendMailer` integration test sends to Resend's test address `delivered@resend.dev`, so it needs a real `RESEND_API_KEY` in `.env.test.local`. Without it, the test fails on purpose.

## Database

`docker-compose.yml` runs two PostgreSQL databases:

| Service | Port | Used by | Data |
|---|---|---|---|
| `postgres` | 5432 | `npm run dev`, Prisma scripts | Named volume (kept) |
| `postgres_test` | 5433 | Integration and e2e tests | In memory (`tmpfs`): emptied whenever the container stops |

Prisma 7 reads the same env files as Next (`prisma.config.ts`). The schema lives in `prisma/schema.prisma`, and migrations in `prisma/migrations/` (committed).

| Script | What it does |
|---|---|
| `npm run db:up` | Start both databases (`docker compose up -d`) |
| `npm run db:migrate` | Create and apply a migration from the schema (development DB). Add a name with `-- --name <name>` |
| `npm run db:deploy` | Apply pending migrations without creating new ones |
| `npm run db:seed` | Create the development user (does nothing if it exists) |
| `npm run db:reset` | Drop the development DB, reapply migrations and seed |
| `npm run db:studio` | Prisma Studio on http://localhost:5555 |
| `npm run auth:generate` | Regenerate the Better Auth models in the schema (run `npm run db:migrate` after) |

The auth tables (`user`, `session`, `account`, `verification`) are generated by the Better Auth CLI. Do not edit them by hand: change the Better Auth config and run `npm run auth:generate`. Users must be created through Better Auth (`auth.api.signUpEmail`), never inserted with Prisma, so passwords are hashed correctly.

Enforced by: ESLint · autofork/no-direct-user-insert

To get a clean test database, restart it: `docker compose restart postgres_test`.

## Architecture

Backend code follows an onion/hexagonal layout in `src/core`, one folder per context:

```
src/core/<context>/
  domain/          entities, value objects and ports (interfaces)
  application/     use cases
  infrastructure/  adapters (Better Auth, Prisma, Resend, ...)
  container.ts     composition root (wiring)
  index.ts         public API for the app, guarded with `server-only`
```

Contexts: `identity` (users and sessions; Better Auth is an adapter), `notifications` (emails) and `shared` (`Email`, Prisma client).

The domain holds our own business rules, not Better Auth's (which owns hashing, sessions and tokens):

| Object | Rule |
|---|---|
| `Email` | Valid format; normalized (trimmed, lowercase) |
| `PasswordPolicy` | Minimum length, used by Better Auth, the forms and the tests |
| `User` | `displayName()` (name, or email), `initials()`, `isEmailVerified()`; `toPrimitives()` / `fromPrimitives()` to pass it to client components |
| `RedirectPath` | Only same-site relative paths; anything else falls back to the dashboard |
| `EmailMessage` | Valid recipient, a subject and both HTML and text bodies |

Rules, enforced by ESLint (`npm run lint`):

- `domain` imports nothing from `application`, `infrastructure`, `container.ts` or `index.ts`.
  Enforced by: ESLint · boundaries/dependencies
- `domain` is isomorphic: no Node built-ins and no frameworks or server libraries, so client components can use it.
  Enforced by: ESLint · no-restricted-imports (src/core/*/domain)
- `application` imports only `domain`.
  Enforced by: ESLint · boundaries/dependencies
- `src/app` imports a context through its `index.ts` or its `domain/`, never `application`, `infrastructure` or `container.ts`.
  Enforced by: ESLint · boundaries/dependencies

The frontend lives in `src/app`. Components sit next to the route that uses them (`_components/`). Code shared between route groups goes in private folders named after what it does: `_auth/` (auth client, auth links), `_seo/`, `_marketing/`.

A `"use client"` file never imports server code: no `@/config/serverConfig`, `server-only`, `next/headers`, nor values from a context's `index.ts` or server layers (types are fine, and so is `domain/`).

Enforced by: ESLint · autofork/no-server-imports-in-client

Route protection has two levels: `src/middleware.ts` redirects to sign-in when there is no session cookie (optimistic, not a security check), and the dashboard layout validates the session against the database.

## Code conventions

- One React component per file. Generated shadcn components (`src/shadcn`) are excluded.
  Enforced by: ESLint · react/no-multi-comp
- Hosts and ports are never hardcoded (`localhost`, `127.0.0.1`, `0.0.0.0`): URLs come from environment config.
  Enforced by: ESLint · no-restricted-syntax
- No generic folders (`lib`, `utils`, `helpers`, `hooks`) in `src`: folders are named after what their code does. `src/shadcn` is excluded (its folders come from `components.json`).
  Enforced by: ESLint · autofork/no-generic-folders

- No semicolons at the end of statements or type members (`src/shadcn` keeps the style of its generator).
  Enforced by: ESLint · semi, autofork/no-type-semicolons
- Strings use single quotes (double quotes only to avoid escaping; JSX attributes keep double quotes).
  Enforced by: ESLint · quotes
- Indentation is 4 spaces, in code and JSX.
  Enforced by: ESLint · indent, react/jsx-indent, react/jsx-indent-props
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `chore:`…).
  Enforced by: commitlint · @commitlint/config-conventional (`commit-msg` hook, installed by `npm install`)

## Tests

The suite follows the test pyramid: most cases run in fast unit and component tests, adapters are checked against real infrastructure, and a few end-to-end tests prove that whole journeys are wired together.

| Script | Level | Tool | What it covers |
|---|---|---|---|
| `npm run test:unit` | Unit | Vitest (node) | Domain objects and use cases (with test doubles of their ports) |
| `npm run test:component` | Component | Vitest (jsdom) + React Testing Library | Forms and UI states, with a fake auth client |
| `npm run test:integration` | Integration | Vitest (node) | Adapters and the Better Auth flows against `postgres_test`, the file system and the Resend API, including Google sign-in with a fake Google token endpoint |
| `npm run test:e2e` | End to end | Playwright | Six user journeys in the browser (desktop, plus the mobile sidebar), Google sign-in included |
| `npm test` | All | | Runs the four levels |

Integration and e2e tests need the databases running (`npm run db:up`); they apply pending migrations to `postgres_test` first. To run one file: `npm run test:e2e -- tests/e2e/identity/sign-in.spec.ts`, or `npx vitest run <path>`.

Folders mirror the code they test:

```
tests/
  shared/        primitive Object Mothers (EmailMother, PasswordMother, NameMother), RegistrationMother,
                 Mailbox (reads filesystem-mailer emails), environment/ (env loader, server-only stub)
  unit/          mirrors src/core: <context>/{domain: tests + mothers, application: tests, infrastructure: test doubles}
  component/     mirrors src/app: (auth)/..., (app)/dashboard/...; _auth/FakeAuthClient, _next/ (router double), _setup/
  integration/   mirrors src/core: <context>/infrastructure/...
  e2e/           <context>/*.spec.ts + pages/ (Page Objects); shared/ (fixtures, global setup)
```

Conventions:

- Unit tests cover domain objects directly and use cases through their ports, with test doubles. Infrastructure adapters are tested by integration tests, not unit tests.
  Enforced by: ESLint · no-restricted-imports (tests/unit)
- Test data comes from Object Mothers (`XMother.create({ ...overrides })`, plus named variants such as `withUnverifiedEmail()`), built on `@faker-js/faker`.
- Components that call Better Auth take an optional `authClient` prop; component tests pass a `FakeAuthClient` instead of mocking modules. Next's router is replaced by a recording double.
  Enforced by: ESLint · autofork/no-module-mocks (tests/component, except its setup)
- E2E tests use Page Objects for screens and Playwright fixtures for state (`registeredUser`, `signedInPage`, `mailbox`). Users are created through the real sign-up endpoint. Add an e2e test only for a new journey; cover details at a lower level.
- Google is faked, never called: integration tests replace its token endpoint with `vi.spyOn(fetch)`. In e2e, Playwright redirects `accounts.google.com` straight back to the callback, and MSW (`tests/e2e/shared/fakeGoogleServer.ts`, preloaded into the e2e server with `NODE_OPTIONS=--import`) answers the token exchange. The fake profile travels in the authorization code, so each test picks its Google user. The Google Cloud configuration itself (client, redirect URI, consent screen) can only be checked by hand against real Google, once per environment.

## Other scripts

| Script | What it does |
|---|---|
| `npm run lint` | ESLint, including the architecture rules |
| `npm run build` | Production build |
| `npm run email:preview` | Preview the email templates on http://localhost:3001 |
| `npx shadcn@latest add <component>` | Add a shadcn/ui component |

The shadcn CLI currently writes `import { cn } from "cn"` in new components. Replace it with `import { cn } from "@/shadcn/lib/utils"`.
