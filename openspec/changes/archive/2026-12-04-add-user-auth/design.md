# Design

## Context

- The app runs on Next.js 15.3 (App Router), React 19, Tailwind 4 and shadcn, all under `src/shadcn`.
- There is no database. The only backend code is `src/app/api/lead/route.ts`, which writes to Google Sheets and notifies Slack.
- Development used to run in Docker (a single `node:24` service) driven by `just`. This change moves Node to the host (see decision 9).
- Shared code currently sits in generic folders: `src/utils/metadata.ts` and `src/hooks/useUTMParams.ts`.
- The landing look is a `purple-600 -> blue-600` gradient, the magicui `ShineBorder` and `AnimatedBeam`, and `gray-50 -> white` backgrounds.
- ESPlotter (Better Auth 1.7) is the reference for the auth **flow**, not for its visuals or architecture. See proposal.md (Why) for motivation and `specs/user-auth/spec.md` for the required behavior.

## Goals / Non-Goals

**Goals:**
- Use Better Auth and Prisma the way their documentation recommends, so that upgrades and the CLIs keep working without patches.
- Set up the onion/hexagonal backend structure now, with a rich domain, so that product code has a place to grow.
- Keep Better Auth confined to infrastructure. The rest of the app depends on our own domain and ports, not on Better Auth types.
- Organize frontend folders by meaning (no `lib/` or `utils/`), while respecting the fixed locations that Next, shadcn and Prisma require.
- Follow the test pyramid: most coverage from fast unit and component tests, real adapters checked by integration tests, and a few end-to-end tests that prove the pieces are wired together.

**Non-Goals:**
- Wrapping Better Auth's own flows (sign-in, sign-up, OAuth, reset) in use cases or server actions.
- Re-implementing in the domain what Better Auth already owns (password hashing, sessions, tokens).
- Account management (profile, change email or password, delete account). These will be added later as new entries in the existing user menu.
- Multi-file Prisma schema per context. It can be adopted later.
- A DI container library.

## Decisions

### 1. Database: Prisma 7 + Postgres
- **Configuration.** `prisma.config.ts` at the project root declares:
  - `schema: prisma/schema.prisma`
  - `migrations.path: prisma/migrations`
  - `migrations.seed: tsx prisma/seed.ts`
  - `datasource.url: env("DATABASE_URL")`

  It loads environment variables with `@next/env` (see decision 11), not with `dotenv`.
- **Client.** The generator is `prisma-client`, with output in `src/core/shared/infrastructure/prisma/generated` (gitignored). The client connects through `@prisma/adapter-pg`, which Prisma 7 requires.
- **Generation.** Prisma 7 no longer generates the client automatically, so `postinstall: prisma generate` is added and generation also runs before `build`.
- **Location.** `prisma/` stays at the root because migrations and seeds cover the whole database, not a single context. Only the generated client lives in `core`.
- **Alternatives considered:**
  - *Drizzle* also has an official Better Auth adapter and is lighter, but its migration and seed tooling is less complete.
  - *A direct `pg.Pool` with MikroORM migrations*, as in ESPlotter, is non-standard for Better Auth and means mapping the schema by hand.

### 2. Auth schema is generated, not hand-written
- **Generation.** The Better Auth CLI (`auth generate --config <path> --output prisma/schema.prisma`) writes the `User`, `Session`, `Account` and `Verification` models. `prisma migrate dev` then creates the migration. The CLI is wrapped in the npm script `auth:generate`, which loads `.env.development.local` first, because the CLI does not load Next's env files.
- **Naming.** Default model names are kept so the adapter needs no `modelName` mapping. The CLI maps tables to lowercase names with `@@map`; Better Auth resolves names through the Prisma model, not the table.
- **Changes later.** Plugin or config changes mean running the CLI again, then creating a new migration.

### 3. Better Auth configuration (standard setup)
- **Mounting.**
  - `betterAuth({...})` uses `prismaAdapter(prisma, { provider: "postgresql" })`.
  - It is mounted at `src/app/api/auth/[...all]/route.ts` with `toNextJsHandler`.
  - The `nextCookies()` plugin goes last in the plugin list, so `auth.api` calls from server code can set cookies.
- **`emailAndPassword`:**
  - `enabled`, `requireEmailVerification: true`: sign-up creates no session, and signing in with an unverified email is refused with `EMAIL_NOT_VERIFIED`
  - `minPasswordLength` taken from the domain's `PasswordPolicy` (decision 4)
  - `resetPasswordTokenExpiresIn: 3600`, `revokeSessionsOnPasswordReset: true`
  - `sendResetPassword` sends the reset email (see decision 6)
- **`emailVerification`:** `sendOnSignUp: true`, `sendOnSignIn: true` (a refused sign-in sends a new link), `autoSignInAfterVerification: true` (the link signs the user in), `expiresIn: 86400`, and `sendVerificationEmail`.
- **Why verification is required.** Better Auth only links a Google identity to an existing account whose email is verified (`requireLocalEmailVerified`, on by default). It stops someone from registering another person's email with their own password and keeping access once that person signs in with Google. With verification required, every account that can sign in is verified, so Google sign-in always links when the emails match. Accounts are matched by email only, and Google's email must be verified too (Google is a trusted provider).
- **Signing up with an email already in use.** With verification required, Better Auth answers it exactly like a new sign-up and creates no second account, so the response does not reveal which emails are registered (the same rule as password recovery). The form shows the usual "check your inbox" message.
  - Better Auth can also email the real owner ("someone tried to sign up with your email") through `onExistingUserSignUp`. It was left out for now.
- **Google.** `socialProviders.google` with `clientId` and `clientSecret`. `account.accountLinking: { enabled: true, trustedProviders: ["google"] }` links accounts that share an email. Google emails are already verified, so linking is safe.
- **Defaults kept.** `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are read from the environment and not repeated in config. Rate limiting uses Better Auth's defaults.
- **No plugins** for organization, admin or jwt.

### 4. Hexagonal boundaries and a rich domain
```
src/core/
  identity/
    domain/          User (entity), PasswordPolicy, RedirectPath (value objects),
                     CurrentUserProvider (port)
    application/     GetCurrentUser, SendEmailVerification, SendPasswordReset
    infrastructure/  betterAuth/auth.ts, BetterAuthCurrentUserProvider
    container.ts     composition root (wiring, no server-only)
    index.ts         public API for the app: server-only, Next request bindings, re-exports
  notifications/
    domain/          EmailMessage (value object), TransactionalEmail, Mailer + EmailRenderer (ports)
    infrastructure/  ResendMailer, FileSystemMailer, ReactEmailRenderer, templates/ (React Email)
    container.ts, index.ts
  shared/
    domain/          Email (value object, used by identity and notifications), InvalidValueError
    infrastructure/prisma/  prismaClient.ts (singleton on globalThis), generated/
```
- **Rich domain: our own logic, not Better Auth's.**
  - `Email`: validates the format and normalizes (trim, lowercase).
  - `PasswordPolicy`: the minimum length lives in one place (no `Password` class: nothing would use it beyond validation). It is used by Better Auth (`minPasswordLength`), the form schemas and the test mothers.
  - `User` (entity, replaces the former `CurrentUser` type): `displayName()` (name, or email when there is none), `initials()`, `isEmailVerified()`. `toPrimitives()` / `fromPrimitives()` cross the server → client component boundary, which only accepts plain data.
  - `RedirectPath`: `RedirectPath.fromUntrusted(value)` returns a same-site relative path or the default (`/dashboard`). It replaces the former `safeRedirect` helper.
  - `EmailMessage`: validates recipient and subject.
  - Better Auth keeps what it owns (password hashing, sessions, tokens). The domain does not re-implement it.
- **How the pieces call each other.**
  - Better Auth's email callbacks call the `SendEmailVerification` and `SendPasswordReset` use cases. They depend on the `EmailRenderer` and `Mailer` ports and greet the user through `User`-level rules (display name).
  - The dashboard reads the user through `GetCurrentUser`. Only `BetterAuthCurrentUserProvider` touches `auth.api.getSession`.
- **Why the flows themselves are not wrapped.** Sign-in, sign-up, OAuth and reset run browser → `/api/auth/*`. That is Better Auth's job, and wrapping them would break OAuth redirects and cookie handling for no benefit.
- **Wiring.**
  - Each context has `container.ts`: a hand-written composition root built from factory functions, without `server-only`. The seed, the Better Auth CLI and the tests load it, because `server-only` throws outside Next's server bundle.
  - `index.ts` is the app's public API. It imports `server-only`, adds the Next request bindings (`headers()`, React `cache()`, `redirect`) and re-exports.
- **Lint enforcement.** `eslint-plugin-boundaries` enforces:
  - `domain` imports nothing from `application`, `infrastructure`, `container.ts`, `index.ts` or `app/`.
  - `domain` stays isomorphic: no Node built-ins and no server libraries. That makes it safe in client components.
  - `application` imports only `domain`.
  - `app/` imports a context through its `index.ts` or its `domain/`. It never imports `application`, `infrastructure` or `container.ts`.
- **Alternative considered:** a lightweight `lib/` layout. It was rejected because the product will grow on onion architecture, and setting the structure now is cheaper than moving code later.

### 5. Frontend organization (cohesive, no `lib/`/`utils/`)
- **Fixed locations, kept as required:**
  - `src/middleware.ts` and `src/app/api/auth/[...all]/route.ts` (Next).
  - `src/shadcn/**` (aliases in `components.json`).
  - `prisma.config.ts` at the root.
- **Shared frontend code across route groups** goes in Next private folders (ignored by routing) named after what they do:
  - `src/app/_auth/authClient.ts`: `createAuthClient` from `better-auth/react`, plus the narrow `AuthClient` type the forms depend on.
  - `src/app/_seo/metadata.ts`, moved from `src/utils/`.
  - `src/app/_marketing/useUTMParams.ts`, moved from `src/hooks/`. It is shared because `api/lead` also imports its `UTMs` type.
- **Route groups:**
  - `(auth)/` holds the split-screen layout and the pages `sign-in`, `register`, `forgot-password`, `reset-password` and `verify-email`, with components next to them in `_components/`.
  - `(app)/dashboard/` holds the layout, the page, and `_components/` (`AppSidebar`, `NavUser`).
- **Forms.**
  - They use `react-hook-form` + `zod` with shadcn form components. Field rules come from the domain (`Email`, `PasswordPolicy`).
  - Behavior matches ESPlotter: a field shows its error once it has been edited or left, and the submit button stays disabled while the form is invalid or busy.
  - Forms call `authClient` (`signUp.email`, `signIn.email`, `signIn.social`, `requestPasswordReset`, `resetPassword`), which is Better Auth's documented client pattern. Each form takes an optional `authClient` prop that defaults to the real client, so component tests can pass a fake without module mocking.
- **Redirect for signed-in users is per page.** It lives in `/sign-in` and `/register`, not in the `(auth)` layout, so `/verify-email`, `/forgot-password` and `/reset-password` also work for signed-in users.
- **`/verify-email`** is the `callbackURL` of verification links. It carries the safe `redirectTo` of the sign-up: no error → that destination (or `/dashboard`); `?error=` → "This link no longer works".
- **"Check your inbox" state.** After sign-up, and after a sign-in refused with `EMAIL_NOT_VERIFIED`, the form is replaced by a message with a "Resend email" button (`sendVerificationEmail`).
- **`account_not_linked`.** When Google returns to the auth page with this error, the notice explains that an account with that email is waiting for email confirmation.
- **Reset success message.** After a password reset, the app redirects to `/sign-in?passwordReset=1`, which shows a persistent status message. A toast could expire before a cold `/sign-in` compiled.

### 6. Email delivery
- **Sending.** The Resend SDK sends emails from `EMAIL_FROM`. Templates are React Email components (`VerifyEmail`, `ResetPassword`) under `core/notifications/infrastructure/templates`; the preview command uses `--dir` to find them there.
- **Sending domain.** Emails come from `noreply@mail.autofork.ai`, a subdomain verified in Resend (SPF, DKIM and bounce records live under the subdomain).
  - A subdomain keeps the sending reputation apart from `autofork.ai`, and its DNS records do not clash with the root domain's.
  - Resend's sandbox sender `onboarding@resend.dev` is not used: it only delivers to the owner of the Resend account.
- **Rendering is a port.** `TransactionalEmail` says what the email is; the `EmailRenderer` port turns it into an `EmailMessage`. `ReactEmailRenderer` is the adapter.
- **Two `Mailer` adapters, chosen by `MAILER_DRIVER` in the composition root.**
  - `resend` is used in production.
  - `filesystem` writes each email as JSON to a local folder. It is used in development (no Resend key needed) and in integration and e2e tests, which read the verification and reset links from those files.
- **No `await` in auth callbacks.** Sending is not awaited inside Better Auth callbacks, as Better Auth recommends, so response times do not reveal whether an email exists. Sending errors are logged.
- **JSX outside Next.** The tsconfig keeps `jsx: preserve` for Next. Email templates declare the automatic JSX runtime with a pragma, and Vitest compiles JSX with the automatic runtime, so tsx (seed), the Better Auth CLI and the tests can load them.
- **Alternative considered:** raw `fetch` with hand-written HTML, as ESPlotter does. It was rejected in favor of the official SDK and component templates.

### 7. Route protection in two levels
- **Level 1: optimistic redirect.** `src/middleware.ts` uses `getSessionCookie()` on `/dashboard/:path*` and only checks that the cookie exists. It redirects to `/sign-in?redirectTo=...`. This is not a security check; it only avoids rendering work. Prisma cannot run in middleware anyway.
- **Level 2: real check.** `(app)/dashboard/layout.tsx` calls `requireCurrentUser()` (the `GetCurrentUser` use case), which validates the session against the database and redirects when there is none, or when the user's email is not verified (`User.isEmailVerified()`; defense in depth for sessions created before verification was required). The call is wrapped in React `cache()` so the layout and the page share one lookup.

### 8. UI shells
- **Auth pages: split screen.**
  - Left side: the form, with logo and a link back to the landing.
  - Right side: a brand panel with the purple → blue gradient, the value proposition, and the reused `AnimatedBeam` and `ShineBorder` accents. The primary button uses the gradient.
  - On small screens the panel is hidden.
  - "Continue with Google" sits above an "or" divider.
- **Landing header:** the GitHub icon is replaced by "Sign in" (outline) and "Register" (brand gradient). For a signed-in user with a verified email, both are replaced by "Go to dashboard".
  - The landing page reads the session on the server (`getCurrentUser`) and passes a plain `isSignedIn` flag to the header, so the header stays a simple, component-testable component.
  - The right button shows on first paint, with no flicker. The cost is that the landing renders per request instead of being static.
- **Dashboard:** the shadcn `sidebar` (`SidebarProvider`, `Sidebar`, `SidebarInset`, `SidebarTrigger`).
  - On desktop it can collapse to icons, and its open state is kept in a cookie. On mobile it opens as a sheet.
  - The header shows the logo; the navigation has "Home" only.
  - The footer holds `NavUser`: avatar or initials (from `User.initials()`), name and email. It opens a `DropdownMenu` with "Sign out", which calls `authClient.signOut()` and then goes to `/sign-in`.
  - The sidebar takes its colors from the `--sidebar-*` tokens, tuned to the brand purple.

### 9. Local tooling: Node on the host, Docker only for Postgres
- **Node runs on the host** (version pinned with `.nvmrc` and `engines`: Node 24). Every command is a plain `npm run …` or `npx …`. No Justfile and no app container, so files are owned by the user and no `chown` is needed.
- **Docker Compose runs only the databases:**
  - `postgres` (named volume) on `localhost:5432`.
  - `postgres_test` (tmpfs: fast, emptied when the container stops) on `localhost:5433`.
- **npm scripts:**

  | Script | Does |
  |---|---|
  | `db:up` | `docker compose up -d` (both databases) |
  | `db:migrate`, `db:deploy`, `db:reset`, `db:seed`, `db:studio` | Prisma CLI on the development database |
  | `auth:generate` | Better Auth CLI with `.env.development.local` loaded |
  | `test:db:migrate` | Apply pending migrations to the test database (non-destructive) |
  | `test:unit`, `test:component`, `test:integration`, `test:e2e`, `test` | Test levels (decision 10); `test` runs all of them |
  | `email:preview` | React Email preview of the templates |
- **Playwright** runs on the host. Chromium is installed once with `npx playwright install --with-deps chromium`.
- **Seed.** `prisma/seed.ts` creates a development user through `auth.api.signUpEmail`, so the password is hashed and stored in `Account` exactly as in real sign-ups. Inserting rows with Prisma directly would produce accounts that cannot sign in. The seed does nothing if the user already exists.
- **Alternative considered:** keeping a Node container (with `just` or npm scripts). It was rejected: it added `chown` workarounds, port forwarding for Prisma Studio, a separate Playwright image, and indirection on every command.

### 10. Testing strategy: the test pyramid
```
        /\        e2e (few)        whole journeys: UI + API + database + email
       /--\
      /    \      integration      adapters against real infrastructure
     /------\
    /        \    component        forms and UI states with a fake auth client
   /----------\
  /            \  unit             domain objects and use cases
```
Tests live in `tests/`. Each level follows the structure of the code it tests:
```
tests/
  shared/                     primitive Object Mothers (EmailMother, PasswordMother, NameMother),
                              RegistrationMother, Mailbox, environment/ (env loader, server-only stub)
  unit/                       Vitest (node): domain objects and use cases, mirroring src/core
    identity/
      domain/                 Email, Password, User, RedirectPath tests + UserMother
      application/            GetCurrentUser, SendEmailVerification, SendPasswordReset tests
      infrastructure/         FakeCurrentUserProvider
    notifications/
      domain/                 EmailMessage tests + EmailMessageMother
      infrastructure/         InMemoryMailer, FakeEmailRenderer
  component/                  Vitest (jsdom) + React Testing Library, mirroring src/app
    (auth)/                   RegisterForm, SignInForm, ForgotPasswordForm, ResetPasswordForm, GoogleErrorNotice, …
    (app)/dashboard/          NavUser
    _auth/                    FakeAuthClient
    _next/, _setup/           next/navigation double, jsdom setup (jest-dom, polyfills)
  integration/                Vitest (node): adapters and Better Auth wiring against postgres_test, mirroring src/core
    identity/infrastructure/
    notifications/infrastructure/
  e2e/                        Playwright: a few whole journeys
    identity/                 specs + pages/ (Page Objects)
    shared/                   fixtures.ts, global-setup.ts
```
- **Unit tests** cover domain objects directly (they are the business logic) and use cases through their ports, with test doubles. Infrastructure adapters are not unit tested.
- **Component tests** render a component with React Testing Library in jsdom. They cover the UI behavior of each form and widget: inline validation, disabled submit, error alerts and their links, dismissing, success states, the "link no longer works" states, and the user menu. The auth client is a fake passed by prop. Next's router is replaced by a small test double.
- **Integration tests** run adapters and the Better Auth wiring against real infrastructure:
  - **Better Auth + Prisma** against `postgres_test`:
    - A valid, expired, revoked, missing or forged session.
    - Sign-up creates `User` + `Account` with a hashed password and sends the verification email.
    - An email already in use is rejected without a second account; wrong credentials are rejected.
    - The reset email is sent for a known address and nothing is sent for an unknown one.
    - A reset changes the password and revokes every session; an invalid reset token is rejected.
    - A valid verification token verifies the email; an invalid one does not.
    - Sign-up creates no session; signing in with an unverified email is refused and sends a new link.
  - **Google sign-in** against `postgres_test`, with a fake Google that only answers the token endpoint (`https://oauth2.googleapis.com/token`, intercepted with `vi.spyOn(fetch)`) with an `id_token` for the test's user. In the redirect flow Better Auth reads that token without checking its signature (it comes straight from Google over TLS), so everything else runs for real: `state` and its cookie, account creation, linking and the session. Scenarios: new account, linking to a verified account, refusing to link to an unverified one, cancelled consent, forged `state`.
  - **`FileSystemMailer`** against the file system.
  - **`ResendMailer`** against the real Resend API, using its test address `delivered@resend.dev`; an invalid key must be logged without throwing. These tests require `RESEND_API_KEY` in `.env.test.local` and fail with a clear message if it is missing. They are never skipped.
- **End-to-end tests** only prove the wiring of whole journeys, one test each:
  1. Registration → "check your inbox" → verification link → dashboard.
  2. Sign-in honoring `redirectTo`; a signed-in user opening `/sign-in` lands on the dashboard.
  3. Password recovery: email → link → new password → sign in.
  4. Google sign-in: button → Google → callback → dashboard. The browser side of Google is intercepted with Playwright (`accounts.google.com` redirects straight back to the callback with the real `state`). The server side is intercepted with MSW, preloaded into the e2e dev server through `NODE_OPTIONS=--import`, so no test code ships in the app. The fake profile travels in the authorization `code`, so each test chooses its own Google user.
  5. Protected area: an anonymous visitor is redirected with `redirectTo`, and after sign out the dashboard is protected again.
  6. The mobile sidebar (`@mobile`, mobile project only).

  Page Objects wrap the screens; fixtures prepare state (`registeredUser` through the real sign-up endpoint and its verification link, `signedInPage`, `mailbox`).
- **Object Mother.** Test data comes only from mothers. Each has named methods (`create`, `random`, `withUnverifiedEmail`…) that accept overrides, and random values come from `@faker-js/faker`.
- **Not automated:** the Google Cloud configuration itself (client ID and secret, redirect URI, consent screen), which only real Google can check, and visual polish. Both are checked by hand once per environment. Signing in to real Google from tests is avoided: Google blocks automated sign-ins, asks for 2FA, and its terms forbid it.
- **Alternatives considered:**
  - Keeping tests next to the source files (rejected in favor of a `tests/` tree that mirrors the code).
  - Vitest browser mode for component tests: a real browser, more faithful but slower. jsdom + React Testing Library was chosen for speed and because it is the standard.
  - Covering every scenario end to end (rejected: slow and against the pyramid).

### 11. Environments and test database
- **Environment files** (all gitignored by the `.env*` rule; no `.example` files are kept):

  | File | Loaded when | Points to |
  |---|---|---|
  | `.env.development.local` | `next dev` and Prisma CLI by default | `localhost:5432` |
  | `.env.test.local` | `NODE_ENV=test` | `localhost:5433`, with `MAILER_DRIVER=filesystem` and the Resend test key |
  | (none) | production | the hosting provider's environment variables |

  In test mode Next deliberately skips `.env.local`, so tests cannot fall back to development credentials.
- **One loader for every tool.** Each tool calls `loadEnvConfig` from `@next/env`:
  - **Vitest:** in a setup file, with `NODE_ENV=test`.
  - **Playwright:** in `playwright.config.ts`. It starts its own dev server on port 3100 (so it never clashes with `npm run dev` on 3000), building into `.next-e2e`, and passes the loaded variables through `webServer.env`, because variables already set in the environment take precedence over Next's `.env` files.
  - **Prisma:** in `prisma.config.ts`. `db:*` scripts act on the development database and `test:db:migrate` (with `NODE_ENV=test`) on the test one, using the same CLI.
- **The test database is never reset by the tests.** Integration and e2e tests run `prisma migrate deploy` (non-destructive) and create their own users with unique emails, so leftover data does not interfere. `postgres_test` lives in tmpfs: restarting the container gives a clean database. This also respects Prisma 7's guard, which refuses destructive commands (`migrate reset`) started by AI agents without explicit consent.
- **Documentation.** `.env.example` is removed. The README lists every variable per file, with its purpose and an example value. The test values are written out in full so they can be pasted directly.

### 12. Conventions enforced by tooling
- `npm run lint` runs ESLint over the whole repository (not only `src`), with project rules in a local plugin (`eslint-rules/`).
- Rule tests in `tests/lint/` prove each rule fails on a violation and passes on correct code (`npm run test:lint`, first step of `npm test`).
- Enforced conventions are listed in the README next to their rule (`Enforced by:` lines). They cover:
  - Architecture: layers, isomorphic domain, no server imports in client components.
  - Code: one component per file, no hardcoded hosts, no generic `lib`/`utils`/`helpers`/`hooks` folders.
  - Tests: unit test scope, no module mocks in component tests.
  - Data: users are only created through Better Auth.
  - Style: no semicolons, single quotes, 4-space indentation.
- Commit messages follow Conventional Commits, checked by commitlint in a husky `commit-msg` hook.

## Risks / Trade-offs

- [The Better Auth CLI may not resolve `@/` tsconfig aliases when loading a config outside the default locations] → Checked during scaffolding: it resolves them.
- [The cookie check in middleware can be fooled by a forged cookie] → The middleware only redirects. The server-side check in the layout is the real guard, and an integration test covers forged and revoked cookies.
- [Automatic linking of Google accounts could be abused if the provider's emails were not verified] → Only Google is listed in `trustedProviders`, and it verifies emails.
- [The onion layering adds ceremony to a small codebase] → Only three thin contexts are created, with no DI library. Lint rules keep the boundaries without extra runtime code.
- [Domain objects used in client components could pull in server code] → Lint forbids Node built-ins and server libraries in `domain`.
- [Fewer e2e tests could miss a broken connection between layers] → Each journey in the list crosses UI, API, database and email once. The detailed cases are covered by component and integration tests.
- [Resend needs a verified domain, and Google OAuth needs configured redirect URIs] → Document both in the README. In development, `MAILER_DRIVER=filesystem` removes the need for Resend.
- [The Resend integration test depends on an external API and a real key] → It only uses Resend's official test address, which does not affect domain reputation. A missing key makes the test fail loudly instead of being skipped.
- [Without committed env templates, a new environment relies on the README] → The README lists every variable per file, with values ready to paste for the test database. A future CI will define test variables as secrets.
- [Node on the host depends on the developer's Node version] → `.nvmrc` and `engines` pin Node 24.
- [better-auth's optional framework peers (for example `@sveltejs/kit`, which wants TypeScript 6) conflict with eslint-config-next under npm's strict peer resolution] → `.npmrc` sets `legacy-peer-deps=true`. Required peers (`vite` for Vitest) are listed as direct dependencies. `@types/node` moved to 24 for Vitest 5.
- [The shadcn CLI writes `import { cn } from "cn"` into new components] → Fix the import to `@/shadcn/lib/utils` after adding a component (documented in the README).
- [Prisma 7's generated client in `src/` must be generated before lint and build] → `postinstall` and a step before `build` both generate it, and the output is gitignored.

## Migration Plan

- **New tables only.** No existing data is affected.
- **Deploy:**
  1. Provision Postgres.
  2. Set the new environment variables.
  3. Run `prisma migrate deploy` before starting the app.
  4. Register the production redirect URI with Google: `<BETTER_AUTH_URL>/api/auth/callback/google`.
- **Rollback:** redeploy the previous build. The landing and the waitlist do not depend on the new tables.
- **Pre-existing fix included:** `<Toaster />` moved inside `<body>` in the root layout (it caused a hydration error).
