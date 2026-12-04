import { auth } from '@/core/identity/container'
import { Mailbox } from '../../../../shared/Mailbox'
import type { Registration } from '../../../../shared/RegistrationMother'

export const VERIFY_SUBJECT = 'Confirm your email for AutoFork'

export function toRequestHeaders(responseHeaders: Headers): Headers {
    const cookie = responseHeaders
        .getSetCookie()
        .map((setCookie) => setCookie.split(';')[0])
        .join('; ')
    return new Headers({ cookie })
}

export async function register(registration: Registration) {
    return auth.api.signUpEmail({ body: { ...registration, callbackURL: '/verify-email' } })
}

export async function verifyEmailOf(email: string): Promise<void> {
    const verification = await new Mailbox().waitForLatest(email, { subject: VERIFY_SUBJECT })
    const token = new URL(Mailbox.linkIn(verification)).searchParams.get('token')!
    await auth.api.verifyEmail({ query: { token } })
}

export async function registerVerified(registration: Registration): Promise<void> {
    await register(registration)
    await verifyEmailOf(registration.email)
}

export async function signInAndGetSessionHeaders(email: string, password: string): Promise<Headers> {
    const { headers } = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true })
    return toRequestHeaders(headers)
}

export async function registerVerifiedAndSignIn(registration: Registration): Promise<Headers> {
    await registerVerified(registration)
    return signInAndGetSessionHeaders(registration.email, registration.password)
}
