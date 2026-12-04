# Tasks

## 1. Environments and local database infrastructure

- [x] 1.1 Add the `postgres:17` service (named volume) and the `postgres_test` service (tmpfs) to `docker-compose.yml` on `autofork__network`, and make the app depend on `postgres`. Verify: both start and accept connections from the app container.
- [x] 1.2 Delete `.env.example` and remove its exception from `.gitignore` (keep `.env*`). Create local `.env.development.local` (pointing to `postgres`) and `.env.test.local` (pointing to `postgres_test`, with `MAILER_DRIVER=filesystem`) with every variable from design decision 11. Verify: `git status` shows neither file as untracked.
- [x] 1.3 Install `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `tsx` and `@next/env`.
  - Create `prisma.config.ts`: schema, migrations path, seed command, `env("DATABASE_URL")`, with variables loaded through `loadEnvConfig`.
  - Create `prisma/schema.prisma` with the `prisma-client` generator writing to `src/core/shared/infrastructure/prisma/generated`, and gitignore that folder.

  Verify: `npx prisma validate` passes, and `NODE_ENV=test npx prisma validate` resolves to the `postgres_test` URL.
- [x] 1.4 Add `postinstall: prisma generate` and make `build` generate first. Add `just` recipes `db-migrate`, `db-deploy`, `db-seed`, `db-reset`, `db-studio` (port exposed), `auth-generate` and `test-db-reset`. Verify: `just --list` shows them, and `just install` produces the generated client.

## 2. Backend structure and tooling

- [x] 2.1 Create the `src/core/{identity,notifications,shared}` folders by layer as needed, plus `src/core/shared/infrastructure/prisma/prismaClient.ts` (a `PrismaPg` adapter with a `globalThis` singleton, importing `server-only`). Verify: `npm run build` passes.
- [x] 2.2 Install `eslint-plugin-boundaries` and configure the layer rules: `domain` imports nothing outward, `application` imports only `domain`, and `app/` imports only `core/*/index.ts`. Verify: `just lint` passes, and a deliberate wrong import (for example, `domain` importing `infrastructure`) fails lint.

## 3. Test infrastructure

- [x] 3.1 Install `vitest` and `@faker-js/faker`. Configure Vitest with the `@/` alias and two projects:
  - `unit`, for `tests/unit`.
  - `integration`, for `tests/integration`, running serially against `postgres_test`.

  A setup file sets `NODE_ENV=test` and calls `loadEnvConfig`. Verify: a smoke test in each project reads `DATABASE_URL` from `.env.test.local`.
- [x] 3.2 Create the shared primitive mothers in `tests/shared/` (`EmailMother`, `PasswordMother`, `NameMother`), built on faker, with named methods such as `random()`, `invalid()` and `tooShort()`. Verify: they are used by the smoke tests and type-check.
- [x] 3.3 Install `@playwright/test`. Add the `e2e` service, using the `mcr.microsoft.com/playwright` image that matches the installed version, to `docker-compose.yml`.
  - `playwright.config.ts` loads `.env.test.local` with `loadEnvConfig`, starts the app through `webServer` with those variables in `webServer.env`, and defines a desktop and a mobile project.
  - `tests/e2e/shared/global-setup.ts` resets and migrates `postgres_test` and clears the mailbox folder.

  Verify: a smoke spec that opens `/` passes in the `e2e` service.
- [x] 3.4 Add the `just` recipes `test-unit`, `test-integration`, `test-e2e` (resets the test database, then runs Playwright) and `test` (all three). Verify: `just test` runs every smoke test green.

## 4. Notifications context (email)

- [x] 4.1 Define the `Mailer` port and the `EmailMessage` type in `core/notifications/domain`. Add `EmailMessageMother` in `tests/unit/notifications/domain` and `InMemoryMailer` (a double of the port) in `tests/unit/notifications/infrastructure`. Verify: everything type-checks, and `domain` has no outward imports (lint).
- [x] 4.2 Implement `ResendMailer` (Resend SDK, `EMAIL_FROM`, logs errors without throwing) and add the Resend settings to `serverConfig.ts`. Verify: `tests/integration/notifications/infrastructure/ResendMailer.test.ts`:
  - Sending to `delivered@resend.dev` is accepted and returns an id.
  - Sending to `bounced@resend.dev`, or with an invalid key, is logged without throwing.
  - A missing `RESEND_API_KEY` fails with a clear message.
- [x] 4.3 Implement `FileSystemMailer`, which writes each email as JSON (recipient, subject, HTML, text) to a configurable folder. Verify: `tests/integration/notifications/infrastructure/FileSystemMailer.test.ts` writes and reads back a message built with `EmailMessageMother`.
- [x] 4.4 Create the React Email templates `VerifyEmail` and `ResetPassword` under `core/notifications/infrastructure/templates`, in AutoFork branding, with a button and a plain fallback link. Verify: the React Email preview (with `--dir` pointing at the templates) renders both.
- [x] 4.5 Expose a mailer from `core/notifications/index.ts` that is chosen by `MAILER_DRIVER` (`resend` | `filesystem`) and imports `server-only`. Verify: with `MAILER_DRIVER=filesystem` in development, an email lands in the mailbox folder.

## 5. Identity context (Better Auth + Prisma)

- [x] 5.1 Install `better-auth`. Create `core/identity/infrastructure/betterAuth/auth.ts` with the Prisma adapter (`postgresql`) and the `emailAndPassword`, `emailVerification`, Google `socialProviders`, `accountLinking` and `nextCookies()` settings from design decision 3. Verify: `just auth-generate` (CLI with `--config` and `--output prisma/schema.prisma`) writes the `User`, `Session`, `Account` and `Verification` models. If `@/` aliases fail to resolve, switch to relative imports and note it.
- [x] 5.2 Create the first migration with `just db-migrate`. Verify: the migration is committed under `prisma/migrations/`, the four tables exist in the development database, and `just test-db-reset` applies it to `postgres_test`.
- [x] 5.3 Implement the `SendEmailVerification` and `SendPasswordReset` use cases on top of the `Mailer` port, and wire them into Better Auth's callbacks without awaiting. Verify: `tests/unit/identity/application/SendEmailVerification.test.ts` and `SendPasswordReset.test.ts` (with `InMemoryMailer` and mothers) check the recipient, the template and the link.
- [x] 5.4 Define the `CurrentUser` type and the `CurrentUserProvider` port in `domain`, the `GetCurrentUser` use case in `application`, and `BetterAuthCurrentUserProvider` (`auth.api.getSession` with headers) in `infrastructure`, wrapped in React `cache()`. Add `CurrentUserMother` and `FakeCurrentUserProvider` to `tests/unit/identity/`. Verify: `tests/unit/identity/application/GetCurrentUser.test.ts` covers both the signed-in and the anonymous case.
- [x] 5.5 Expose `getCurrentUser`, `requireCurrentUser` (redirects to `/sign-in`) and the auth handler from `core/identity/index.ts`. Mount `src/app/api/auth/[...all]/route.ts` with `toNextJsHandler`. Verify: `GET /api/auth/ok` returns ok.
- [x] 5.6 Write the integration tests for identity:
  - `tests/integration/identity/infrastructure/BetterAuthCurrentUserProvider.test.ts`: a valid, expired, revoked or missing session cookie gives the right `CurrentUser` or `null`.
  - `betterAuthWiring.test.ts`: sign-up creates `User` + `Account` with a hashed password and delivers a verification email through the configured mailer.

  Verify: `just test-integration` is green.
- [x] 5.7 Write `prisma/seed.ts`, which creates a development user through `auth.api.signUpEmail` and does nothing if the user already exists. Verify: `just db-seed` runs twice without errors, and the seeded user can sign in.

## 6. Frontend reorganization

- [x] 6.1 Move `src/utils/metadata.ts` to `src/app/_seo/metadata.ts` and `src/hooks/useUTMParams.ts` to `src/app/_marketing/useUTMParams.ts`. Update every import, including `api/lead/route.ts`, and delete the empty `src/utils/` and `src/hooks/`. Verify: `just lint` and `just build` pass, and the landing waitlist form still submits.
- [x] 6.2 Create `src/app/_auth/authClient.ts` (`createAuthClient` from `better-auth/react`) and `src/app/_auth/safeRedirect.ts`. Add `AUTH.SIGN_IN_PATH` and `AUTH.AFTER_LOGIN_PATH` to `globalConfig.ts`, and the database, auth and Google settings to `serverConfig.ts`. Verify: the app starts with `.env.development.local`. `safeRedirect` is covered by the e2e tests in 7.5.

## 7. Auth pages

- [x] 7.1 Add the shadcn components the auth pages need (`form`/`field`, `label`, `separator`) and install `react-hook-form`, `zod` and `@hookform/resolvers`. Verify: the components appear under `src/shadcn/components/ui`.
- [x] 7.2 Build the `(auth)/layout.tsx` split-screen shell: the form column with logo and back link, and the brand panel with gradient, value proposition, reused `AnimatedBeam` and `ShineBorder` (hidden on mobile). Redirect signed-in users to `/dashboard`. Also build the shared pieces: `PasswordField`, `BusyButton`, `GoogleButton` (`callbackURL` and `errorCallbackURL`), `AuthErrorAlert` and `AuthSwitchLink`. Verify: check by hand at desktop and mobile widths.
- [x] 7.3 Create the e2e support in `tests/e2e/`:
  - Page Objects in `identity/pages/` (`SignInPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `DashboardPage`).
  - `identity/RegistrationMother.ts`.
  - `shared/Mailbox.ts`, which reads `FileSystemMailer` output and extracts links.
  - `shared/fixtures.ts` (`registeredUser` created through real sign-up, `signedInPage`, `mailbox`).

  Verify: they are used by the specs below.
- [x] 7.4 Build `/register`: name, email, password and confirmation; zod validation shown on edit or blur; submit disabled while invalid or busy; `signUp.email` then redirect to the safe destination; "email in use" error with a sign-in link. Verify: `tests/e2e/identity/registration.spec.ts` covers the scenarios of *Email and password sign-up*.
- [x] 7.5 Build `/sign-in`: email, password, a "Forgot password?" link and Google; `signIn.email` then redirect to the safe destination; the error alert with a link to create an account. Verify: `tests/e2e/identity/sign-in.spec.ts` covers *Email and password sign-in*, *Safe post-authentication redirect* (relative destinations honored; absolute, `//` and backslash destinations ignored) and *Auth pages for signed-in users*.
- [x] 7.6 Build `/forgot-password` (`requestPasswordReset` with the same generic confirmation either way) and `/reset-password` (a form when the token is valid; a "link no longer works" state when it is missing, invalid or expired; on success a toast and a redirect to `/sign-in`). Verify: `tests/e2e/identity/password-recovery.spec.ts` covers *Password recovery request* and *Password reset*: the reset link is taken from the mailbox, no email is sent for an unknown address, and other sessions are revoked.
- [x] 7.7 Handle the verification link result: a successful link lands on `/dashboard`, and an invalid or expired link shows a "link no longer works" message. Verify: `tests/e2e/identity/email-verification.spec.ts` covers *Email verification without blocking access*, including that an unverified user can reach `/dashboard`.

## 8. Protected dashboard

- [x] 8.1 Add `src/middleware.ts` with a `getSessionCookie` redirect for `/dashboard/:path*` to `/sign-in?redirectTo=<path>`. Add the shadcn `sidebar`, `avatar` and `dropdown-menu` components, and tune the `--sidebar-*` tokens to the brand purple. Verify: `use-mobile` resolves through the `components.json` hooks alias, and lint and build pass.
- [x] 8.2 Build `(app)/dashboard/layout.tsx`, which calls `requireCurrentUser()` and renders `SidebarProvider`, `AppSidebar` (logo header, "Home" nav, `NavUser` footer), `SidebarInset` and `SidebarTrigger`. Build `page.tsx` with the "Welcome, {name}" greeting.
- [x] 8.3 Build `NavUser`: avatar or initials, name and email, and a `DropdownMenu` with "Sign out" (`authClient.signOut()` then `router.replace("/sign-in")`).
- [x] 8.4 Verify the protected area end to end: `tests/e2e/identity/protected-area.spec.ts` covers *Protected authenticated area* (anonymous redirect with `redirectTo`, a stale cookie after deleting the session row, the greeting) and *Authenticated user menu and sign out* (menu contents, sign out, going back to `/dashboard` redirects again, the mobile project opens the sidebar from the menu button).

## 9. Documentation and final integration check

- [x] 9.1 Document the setup in the README:
  - Every environment variable, per file (`.env.development.local` and `.env.test.local`), with its purpose and an example value. Test container values are written out ready to paste.
  - Creating the Google OAuth client (redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`) and the Resend sender domain and test key.
  - The `just` database and test recipes, and the seed credentials.
  - The `core` layer rules and the `tests/` structure and conventions (use-case unit tests, Object Mothers, Page Objects).

  Verify: a clean clone gets to a working sign-in and a green `just test` by following only the README.
## 10. Rework: host tooling, rich domain and test pyramid

- [x] 10.1 Move Node to the host and Docker to the databases only (design decision 9):
  - `docker-compose.yml` keeps only `postgres` (volume, `localhost:5432`) and `postgres_test` (tmpfs, `localhost:5433`). The `node` and `e2e` services are removed.
  - Delete the `Justfile`. Add the npm scripts `db:up`, `db:migrate`, `db:deploy`, `db:reset`, `db:seed`, `db:studio`, `auth:generate`, `test:db:migrate`, `test:unit`, `test:component`, `test:integration`, `test:e2e`, `test` and `email:preview`.
  - Pin Node 24 with `.nvmrc` and `engines`. Point both env files at `localhost`.
  - Remove the Prisma Studio port forwarder.

  Verify: with only `npm run db:up` running in Docker, `npm run db:migrate`, `npm run db:seed`, `npm run dev`, `npm run auth:generate` and `npm run db:studio` work from the host, and new files belong to the user.
- [x] 10.2 Make the identity domain rich (design decision 4):
  - `Email` (in `shared/domain`), `PasswordPolicy` and `RedirectPath` value objects.
  - A `User` entity with `displayName()`, `initials()`, `isEmailVerified()` and `toPrimitives()`/`fromPrimitives()`, replacing the `CurrentUser` type.
  - `EmailMessage` becomes a value object that validates recipient and subject.
  - Better Auth takes `minPasswordLength` from `PasswordPolicy`. The use cases greet with `User`-level rules. `NavUser` uses `initials()`, and the forms take their field rules from the domain. `RedirectPath` replaces `safeRedirect`.

  Verify: unit tests for every domain object and use case in `tests/unit/` pass; `npm run lint` passes.
- [x] 10.3 Update the layer rules: `app/` may import `core/*/domain` (besides `index.ts`), and `domain` may not import Node built-ins or server libraries. Verify: `npm run lint` passes, and a deliberate `node:fs` import in `domain` fails lint.
- [x] 10.4 Add component tests:
  - Install `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` and `jsdom`, and add a `component` Vitest project (jsdom).
  - Forms take an optional `authClient` prop; add a `FakeAuthClient` and a router test double.
  - Cover, in `tests/component/` (mirroring `src/app`): inline validation and disabled submit, "email in use" and "wrong credentials" alerts with their links, dismissing an alert, the generic forgot-password confirmation, password mismatch, the "link no longer works" states, the Google error notice, and the user menu.

  Verify: `npm run test:component` passes.
- [x] 10.5 Move detailed backend scenarios to integration tests against `postgres_test`: email already in use, wrong credentials, reset email only for known addresses, reset changes the password and revokes every session, invalid reset token, valid and invalid verification tokens. Verify: `npm run test:integration` passes, except the Resend test while `RESEND_API_KEY` is missing (task 4.2).
- [x] 10.6 Trim the e2e suite to the six journeys of design decision 10, running Playwright on the host against a dev server on port 3100. Verify: `npm run test:e2e` passes with six tests.
- [x] 10.7 Update the README for host Node, the npm scripts, the rich domain, the layer rules and the test pyramid (levels, folders, conventions). Verify: a clean clone gets to a working sign-in by following only the README.

## 12. Required email verification and Google sign-in tests

- [x] 12.1 Require email verification (design decision 3): `requireEmailVerification: true` and `sendOnSignIn: true`. `requireCurrentUser()` also rejects users whose email is not verified. Verify: integration tests show sign-up creates no session, and a sign-in with an unverified email is refused and sends a new link.
- [x] 12.2 Add the "check your inbox" state with a "Resend email" button, shown after sign-up and after a sign-in refused with `EMAIL_NOT_VERIFIED`. Verification links carry the safe `redirectTo` through `/verify-email`. Verify: component tests for both forms and for resending.
- [x] 12.3 Show a specific notice for Google's `account_not_linked` error. Verify: component test of `GoogleErrorNotice`.
- [x] 12.4 Add the Google sign-in integration tests with a fake token endpoint: new account, linking to a verified account, refusing an unverified one, cancelled consent, forged `state`. Verify: `npm run test:integration` passes.
- [x] 12.5 Add the Google e2e journey (Playwright routes `accounts.google.com`; MSW preloaded into the e2e server answers the token endpoint), make registration go through the verification link, and have the `registeredUser` fixture verify its email. Verify: `npm run test:e2e` passes.

## 13. Landing header entry points

- [x] 13.1 Replace the GitHub icon in the landing header with "Sign in" and "Register" links, or "Go to dashboard" when the visitor is signed in with a verified email. Verify: component tests of the header for both states, and the sign-in e2e journey checks "Go to dashboard" on the landing after signing in.

## 11. Final integration check

- [ ] 11.1 Run the final check on fresh databases:
  - `npm test` (unit, component, integration and e2e) is green, and so are `npm run lint` and `npm run build`. Report the number of tests per level.
  - Check by hand what is not automated: Google sign-in (a new account, and linking to an existing email account), the cancelled Google consent screen, a real email received through Resend, and the visual polish of the auth shell and sidebar at desktop and mobile widths.

## Workflow follow-up

- Archive the change once it has been implemented and reviewed.
