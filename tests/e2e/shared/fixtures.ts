import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test'
import { Mailbox } from '../../shared/Mailbox'
import { RegistrationMother, type Registration } from '../../shared/RegistrationMother'

export const VERIFY_SUBJECT = 'Confirm your email for AutoFork'

type Fixtures = {
    mailbox: Mailbox
    registeredUser: Registration
    signedInPage: Page
}

// Better Auth rejects requests without a trusted Origin header.
export async function postToAuth(request: APIRequestContext, baseURL: string, path: string, data: object) {
    const response = await request.post(`/api/auth${path}`, { data, headers: { origin: baseURL } })
    expect(response.ok(), `POST /api/auth${path} failed with ${response.status()}`).toBeTruthy()
    return response
}

export const test = base.extend<Fixtures>({
    mailbox: async ({}, use) => {
        await use(new Mailbox())
    },
    registeredUser: async ({ playwright, baseURL }, use) => {
        const registration = RegistrationMother.create()
        // Separate request context: signing up must not sign the test's page in.
        const request = await playwright.request.newContext({ baseURL })
        // Same payload as the registration form, including where the verification link lands.
        await postToAuth(request, baseURL!, '/sign-up/email', { ...registration, callbackURL: '/verify-email' })
        const verification = await new Mailbox().waitForLatest(registration.email, { subject: VERIFY_SUBJECT })
        await request.get(Mailbox.linkIn(verification), { maxRedirects: 0 })
        await request.dispose()
        await use(registration)
    },
    signedInPage: async ({ page, baseURL, registeredUser }, use) => {
        // page.request shares cookies with the page, so this signs the page in.
        await postToAuth(page.request, baseURL!, '/sign-in/email', { email: registeredUser.email, password: registeredUser.password })
        await use(page)
    },
})

export { expect }
