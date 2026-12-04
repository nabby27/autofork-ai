import { describe, expect, it } from 'vitest'
import { auth } from '@/core/identity/container'
import { Mailbox } from '../../../../shared/Mailbox'
import { PasswordMother } from '../../../../shared/PasswordMother'
import { RegistrationMother } from '../../../../shared/RegistrationMother'
import { register, registerVerified, VERIFY_SUBJECT } from './betterAuthUsers'

describe('Better Auth sign-in', () => {
    it('signs a user with a verified email in', async () => {
        const registration = RegistrationMother.create()
        await registerVerified(registration)

        const result = await auth.api.signInEmail({ body: { email: registration.email, password: registration.password } })

        expect(result.user.email).toBe(registration.email)
        expect(result.token).toBeTruthy()
    })

    it('refuses a user whose email is not verified and sends a new verification link', async () => {
        const registration = RegistrationMother.create()
        await register(registration)
        await new Mailbox().waitForLatest(registration.email, { subject: VERIFY_SUBJECT })

        await expect(auth.api.signInEmail({ body: { email: registration.email, password: registration.password } })).rejects.toMatchObject({
            body: expect.objectContaining({ code: 'EMAIL_NOT_VERIFIED' }),
        })

        await expect.poll(async () => (await new Mailbox().emailsTo(registration.email)).length).toBe(2)
    })

    it('rejects a wrong password', async () => {
        const registration = RegistrationMother.create()
        await registerVerified(registration)

        await expect(auth.api.signInEmail({ body: { email: registration.email, password: PasswordMother.valid() } })).rejects.toMatchObject({
            body: expect.objectContaining({ code: 'INVALID_EMAIL_OR_PASSWORD' }),
        })
    })
})
