# Proposal

## Why

AutoFork is a landing page with a waitlist and has no users. Before the product itself can be built, people need to be able to create an account, sign in and reach a private area. This change also sets up the database, the migrations and the backend architecture (onion/hexagonal) that the rest of the product will grow on.

## What Changes

- Add a Postgres database managed with Prisma 7: schema, versioned migrations and a seed script. Postgres runs in `docker-compose.yml`, with npm scripts to migrate, seed, reset and open Prisma Studio.
- Run Node directly on the host. Docker Compose only runs the databases. **BREAKING (local setup):** the `node` service and the `Justfile` are removed; every command is a plain `npm run …` or `npx …`.
- Add authentication with Better Auth, set up the standard way: the official Prisma adapter, the Next.js route handler and the `nextCookies` plugin.
  - Email and password sign-up and sign-in.
  - Google sign-in. An account with the same email is linked rather than duplicated.
  - Email verification that does not block access: the user is signed in right after sign-up and a verification email is sent.
  - Password recovery (forgot password and reset password). A reset signs out every other session.
  - Sign out.
- Send transactional emails through Resend, using React Email templates.
- Add auth pages (`/sign-in`, `/register`, `/forgot-password`, `/reset-password`) in a split-screen layout: the form on one side and a brand panel matching the landing look on the other.
- Replace the GitHub icon in the landing header with "Sign in" and "Register" links, or "Go to dashboard" for a signed-in user.
- Add a protected `/dashboard` with a responsive shadcn sidebar. The signed-in user's info sits at the bottom and opens a menu that, for now, only holds "Sign out". The content area shows a greeting only.
- Add a test setup that follows the test pyramid, organized like the code it tests:
  - Unit tests (Vitest) for domain objects and use cases, with test doubles built from Object Mothers.
  - Component tests (Vitest + React Testing Library on jsdom) for forms and UI states.
  - Integration tests (Vitest) for infrastructure adapters and the Better Auth wiring, against a dedicated test database and the real Resend API.
  - A few end-to-end tests (Playwright) that check whole user journeys are wired together.
- Separate the environments: `.env.development.local` uses the development database and `.env.test.local` uses a separate `postgres_test` service.
- Introduce the backend structure `src/core/<context>/{domain,application,infrastructure}` for the `identity`, `notifications` and `shared` contexts, with a rich domain (entities and value objects that hold our own business rules). Layer rules are enforced by lint.
- Reorganize the frontend's shared helpers into folders named after what they do:
  - `src/utils/metadata.ts` moves to `src/app/_seo/metadata.ts`.
  - `src/hooks/useUTMParams.ts` moves to `src/app/_marketing/useUTMParams.ts`.
  - The `src/utils/` and `src/hooks/` folders are removed.

Out of scope:
- Account deletion.
- Profile page (changing name, email or password).
- Dashboard content.
- Removing the waitlist or the email capture on the landing, which keeps working alongside sign-up.
- Organizations (the product is B2C).
- Upgrading to Next.js 16.
- Moving the lead capture (`/api/lead`) into `core`.

## Capabilities

### New Capabilities
- `user-auth`: user identity and access. Covers sign-up, sign-in with email/password and Google, email verification, password recovery, sign out, access control for the authenticated area, and the authenticated user's menu.

### Modified Capabilities
<!-- None: there are no existing specs. -->

## Impact

- **New dependencies:** `better-auth`, `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `resend`, `@react-email/components`, `react-hook-form`, `zod`, `@hookform/resolvers`, `server-only`, `tsx`, `@next/env`, `eslint-plugin-boundaries`, `vitest`, `vite`, `@playwright/test`, `@faker-js/faker`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` and `jsdom`, plus the shadcn components `sidebar`, `avatar`, `dropdown-menu`, `form`/`field`, `label` and `separator`.
- **Infrastructure:**
  - `docker-compose.yml` only runs `postgres` (with a volume, port 5432) and `postgres_test` (tmpfs, port 5433). The `node` service is removed.
  - The `Justfile` is removed. npm scripts cover the database, auth schema generation, tests and email preview.
  - Node is pinned to 24 (`.nvmrc`, `engines`). `.npmrc` sets `legacy-peer-deps=true`.
  - `postinstall: prisma generate`.
  - New environment variables: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` and `MAILER_DRIVER`.
- **Environment files:**
  - New `.env.development.local` and `.env.test.local`, both gitignored.
  - **BREAKING (local setup):** `.env.example` is removed. Environment variables are documented in the README instead.
  - `.gitignore` keeps only the `.env*` rule.
- **New routes:** `/api/auth/*`, `/sign-in`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` and `/dashboard`.
- **Moved files:** imports of `metadata` and `useUTMParams` are updated, including in `src/app/api/lead/route.ts`.
- **External services:** a Google OAuth client and a Resend account with a verified sending domain. The Resend integration test needs a real API key in `.env.test.local`.
