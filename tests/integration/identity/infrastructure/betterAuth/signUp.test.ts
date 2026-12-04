import { describe, expect, it } from 'vitest'
import { prisma } from '@/core/shared/infrastructure/prisma/prismaClient'
import { Mailbox } from '../../../../shared/Mailbox'
import { RegistrationMother } from '../../../../shared/RegistrationMother'
import { register, VERIFY_SUBJECT } from './betterAuthUsers'

describe('Better Auth sign-up', () => {
    it('creates the user with a hashed password, without a session, and sends the verification email', async () => {
        const registration = RegistrationMother.create()

        const result = await register(registration)

        expect(result.token).toBeNull()
        const user = await prisma.user.findUniqueOrThrow({ where: { email: registration.email }, include: { accounts: true, sessions: true } })
        expect(user).toMatchObject({ name: registration.name, emailVerified: false })
        expect(user.sessions).toHaveLength(0)
        expect(user.accounts).toHaveLength(1)
        expect(user.accounts[0].providerId).toBe('credential')
        expect(user.accounts[0].password).toBeTruthy()
        expect(user.accounts[0].password).not.toContain(registration.password)

        const email = await new Mailbox().waitForLatest(registration.email, { subject: VERIFY_SUBJECT })
        expect(Mailbox.linkIn(email)).toContain('/api/auth/verify-email?token=')
    })

    it('answers an email already in use like a new sign-up, without creating a second account', async () => {
        const registration = RegistrationMother.create()
        await register(registration)

        const result = await register(RegistrationMother.create({ email: registration.email }))

        expect(result.token).toBeNull()
        await expect(prisma.user.count({ where: { email: registration.email } })).resolves.toBe(1)
    })

    it('rejects a password that breaks the password policy', async () => {
        await expect(register(RegistrationMother.create({ password: 'short' }))).rejects.toMatchObject({
            body: expect.objectContaining({ code: 'PASSWORD_TOO_SHORT' }),
        })
    })
})
