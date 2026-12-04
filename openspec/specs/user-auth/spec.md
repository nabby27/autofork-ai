# user-auth Specification

## Purpose

Lets people create an AutoFork account, sign in with email/password or Google, recover access to their account, and reach a private area that only authenticated users can see.

## Requirements

### Requirement: Email and password sign-up
The system SHALL let a visitor create an account with name, email, password and password confirmation. The password MUST be at least 8 characters long and match its confirmation. A new account MUST NOT get a session until its email is verified: the form SHALL be replaced by a message asking the user to confirm their email.

#### Scenario: Successful sign-up
- **WHEN** a visitor submits the registration form with a name, an unused email, and a valid matching password
- **THEN** an account is created without a session, a verification email is sent, and the form is replaced by a message asking the user to check their inbox

#### Scenario: Email already in use
- **WHEN** a visitor submits the registration form with an email that already belongs to an account
- **THEN** no new account is created and the visitor sees the same "check your inbox" message as a new sign-up, so the response does not reveal which emails are registered

#### Scenario: Invalid form input
- **WHEN** a field has been edited or left and its value is invalid (malformed email, password shorter than 8 characters, or confirmation not matching)
- **THEN** an inline error is shown under that field and the submit button stays disabled

### Requirement: Email verification required
A user SHALL verify their email before using the authenticated area. The verification link MUST expire after 24 hours. Following a valid link SHALL mark the email as verified, sign the user in, and send them to the post-login destination.

#### Scenario: Valid verification link
- **WHEN** the user opens the verification link within 24 hours
- **THEN** the email is marked as verified, the user is signed in, and is redirected to `/dashboard` (or to the safe `redirectTo` destination requested when signing up)

#### Scenario: Expired or invalid verification link
- **WHEN** the user opens a verification link that is expired or invalid
- **THEN** the email stays unverified and the user sees a message saying the link no longer works

### Requirement: Resend the verification email
While waiting for verification, the user SHALL be able to request a new verification email from the "check your inbox" message.

#### Scenario: Resend requested
- **WHEN** the user asks to resend the verification email
- **THEN** a new verification email is sent to their address and the message confirms it was sent

### Requirement: Email and password sign-in
The system SHALL let a user with an email/password account sign in with those credentials and send them to the post-login destination. A user whose email is not verified MUST NOT be signed in: a new verification email SHALL be sent and the "check your inbox" message shown instead.

#### Scenario: Successful sign-in
- **WHEN** a user with a verified email submits correct email and password
- **THEN** a session is created and the user is redirected to `/dashboard` (or to the safe `redirectTo` destination if one was provided)

#### Scenario: Unverified email
- **WHEN** a user whose email is not verified submits correct email and password
- **THEN** no session is created, a new verification email is sent, and the user is asked to check their inbox

#### Scenario: Wrong credentials
- **WHEN** a user submits an email and password that do not match an account
- **THEN** no session is created and a dismissable error is shown, together with a link to create an account

### Requirement: Google sign-in
The system SHALL let a visitor sign up or sign in with their Google account from both the sign-in and the registration pages. Accounts are matched by email: when an account with the same verified email already exists, the Google identity MUST be linked to it instead of creating a duplicate. It MUST NOT be linked to an account whose email is not verified.

#### Scenario: First sign-in with Google
- **WHEN** a visitor without an account completes Google sign-in
- **THEN** an account is created from their Google name, email, and avatar, the email is considered verified, and the user is signed in and redirected to the post-login destination

#### Scenario: Google email matches an existing verified account
- **WHEN** a user whose email/password account has a verified email completes Google sign-in with the same email
- **THEN** the Google identity is linked to the existing account and the user is signed in to it

#### Scenario: Google email matches an unverified account
- **WHEN** a visitor completes Google sign-in with the email of an account whose email is not verified
- **THEN** nothing is linked, no session is created, and the auth page explains that an account with that email is waiting for email confirmation

#### Scenario: Google sign-in cancelled or failed
- **WHEN** the visitor cancels the Google consent screen or the provider returns an error
- **THEN** the visitor is returned to the auth page with an error message and no session is created

### Requirement: Password recovery request
The system SHALL let a user request a password reset link by email. The response MUST be the same whether or not an account exists for that email, so it does not reveal which emails are registered. The reset link SHALL expire after 1 hour.

#### Scenario: Reset requested for an existing account
- **WHEN** a user submits the forgot-password form with the email of an existing account
- **THEN** a reset email is sent and the page shows a generic confirmation message

#### Scenario: Reset requested for an unknown email
- **WHEN** a user submits the forgot-password form with an email that has no account
- **THEN** no email is sent and the page shows the same generic confirmation message

### Requirement: Password reset
The system SHALL let a user set a new password from a valid reset link. The new password MUST be at least 8 characters long and match its confirmation. A successful reset SHALL revoke all of the user's sessions and send them to sign in.

#### Scenario: Successful reset
- **WHEN** a user opens a valid reset link and submits a valid, matching new password
- **THEN** the password is changed, all of the user's sessions are revoked, a success message is shown, and the user is redirected to `/sign-in`

#### Scenario: Invalid or expired reset link
- **WHEN** a user opens a reset link that is missing its token, is expired, or is invalid
- **THEN** no password form is shown and the page explains that the link no longer works, with a link to request a new one

### Requirement: Safe post-authentication redirect
The system SHALL accept an optional `redirectTo` destination on the auth pages and keep it when switching between sign-in and registration. Only same-site relative paths MUST be honored; anything else SHALL fall back to `/dashboard`.

#### Scenario: Relative destination is honored
- **WHEN** a user signs in from `/sign-in?redirectTo=/dashboard/anything`
- **THEN** the user is redirected to `/dashboard/anything` after signing in

#### Scenario: External destination is ignored
- **WHEN** `redirectTo` is an absolute URL, starts with `//`, or contains a backslash
- **THEN** the user is redirected to `/dashboard` after signing in

### Requirement: Auth pages for signed-in users
The system SHALL NOT show the sign-in or registration pages to a user who already has a valid session.

#### Scenario: Signed-in user opens the sign-in page
- **WHEN** a user with a valid session navigates to `/sign-in` or `/register`
- **THEN** the user is redirected to `/dashboard`

### Requirement: Account entry points on the landing page
The landing page header SHALL offer links to sign in and to register to visitors without a session. For a user signed in with a verified email, those links SHALL be replaced by a link to the dashboard.

#### Scenario: Visitor without a session
- **WHEN** a visitor without a session opens the landing page
- **THEN** the header shows a "Sign in" link to `/sign-in` and a "Register" link to `/register`

#### Scenario: Signed-in user
- **WHEN** a user signed in with a verified email opens the landing page
- **THEN** the header shows a "Go to dashboard" link to `/dashboard` instead of the sign-in and register links

### Requirement: Protected authenticated area
The system SHALL restrict `/dashboard` and every route under it to users with a valid session and a verified email. The session MUST be validated on the server before any protected content is rendered.

#### Scenario: Anonymous visitor opens the dashboard
- **WHEN** a visitor without a session navigates to `/dashboard`
- **THEN** the visitor is redirected to `/sign-in` with `redirectTo` set to the requested path

#### Scenario: Stale or forged session cookie
- **WHEN** a request to `/dashboard` carries a session cookie that is expired, revoked, or invalid
- **THEN** no protected content is rendered and the visitor is redirected to `/sign-in`

#### Scenario: Session of a user with an unverified email
- **WHEN** a request to `/dashboard` carries a valid session of a user whose email is not verified
- **THEN** no protected content is rendered and the visitor is redirected to `/sign-in`

#### Scenario: Authenticated user opens the dashboard
- **WHEN** a user with a valid session navigates to `/dashboard`
- **THEN** the dashboard is shown with a greeting that includes the user's name

### Requirement: Authenticated user menu and sign out
The authenticated area SHALL show the user's avatar (or initials when there is none), name, and email in a navigation sidebar that collapses on desktop and opens as a panel on mobile. Activating the user's entry SHALL open a menu that includes "Sign out".

#### Scenario: User opens the user menu
- **WHEN** an authenticated user activates their entry at the bottom of the sidebar
- **THEN** a menu opens showing their name and email and a "Sign out" option

#### Scenario: User signs out
- **WHEN** the user selects "Sign out"
- **THEN** the current session is ended and the user is redirected to `/sign-in`, and navigating back to `/dashboard` redirects to `/sign-in` again

#### Scenario: Mobile navigation
- **WHEN** an authenticated user views the dashboard on a mobile-sized screen
- **THEN** the sidebar is hidden and can be opened as a panel from a menu button
