import { afterEach, beforeEach, describe, expect, it, type MockInstance } from 'vitest'
import { auth } from '@/core/identity/container'
import { BetterAuthCurrentUserProvider } from '@/core/identity/infrastructure/BetterAuthCurrentUserProvider'
import { prisma } from '@/core/shared/infrastructure/prisma/prismaClient'
import { GoogleProfileMother } from '../../../../shared/GoogleProfileMother'
import { RegistrationMother } from '../../../../shared/RegistrationMother'
import { register, registerVerified } from './betterAuthUsers'
import { cancelGoogleConsent, fakeGoogleTokenEndpoint, returnFromGoogleWithForgedState, signInWithGoogle } from './googleSignIn'

async function providersOf(email: string): Promise<string[]> {
    const accounts = await prisma.account.findMany({ where: { user: { email } }, orderBy: { providerId: 'asc' } })
    return accounts.map((account) => account.providerId)
}

describe('Google sign-in', () => {
    let googleTokenEndpoint: MockInstance

    beforeEach(() => {
        googleTokenEndpoint = fakeGoogleTokenEndpoint()
    })

    afterEach(() => {
        googleTokenEndpoint.mockRestore()
    })

    it('creates a verified account for a new Google user and signs them in', async () => {
        const profile = GoogleProfileMother.create()

        const { location, sessionCookie } = await signInWithGoogle(profile)

        expect(location).toContain('/dashboard')
        const user = await new BetterAuthCurrentUserProvider(auth, async () => sessionCookie).current()
        expect(user?.toPrimitives()).toMatchObject({ name: profile.name, email: profile.email, emailVerified: true, image: profile.picture })
        await expect(providersOf(profile.email)).resolves.toEqual(['google'])
    })

    it('links Google to an existing account whose email is verified', async () => {
        const registration = RegistrationMother.create()
        await registerVerified(registration)

        const { location } = await signInWithGoogle(GoogleProfileMother.create({ email: registration.email }))

        expect(location).toContain('/dashboard')
        await expect(prisma.user.count({ where: { email: registration.email } })).resolves.toBe(1)
        await expect(providersOf(registration.email)).resolves.toEqual(['credential', 'google'])
    })

    it('does not link Google to an account whose email is not verified', async () => {
        const registration = RegistrationMother.create()
        await register(registration)

        const { location } = await signInWithGoogle(GoogleProfileMother.create({ email: registration.email }))

        expect(location).toContain('/sign-in')
        expect(location).toContain('error=account_not_linked')
        await expect(providersOf(registration.email)).resolves.toEqual(['credential'])
    })

    it('sends the user back to the auth page when they cancel the consent screen', async () => {
        const { location, sessionCookie } = await cancelGoogleConsent()

        expect(location).toContain('/sign-in')
        expect(location).toContain('error=access_denied')
        expect(sessionCookie.get('cookie')).not.toContain('session_token')
    })

    it('rejects a callback whose state does not match the one it started with', async () => {
        const profile = GoogleProfileMother.create()

        const { location } = await returnFromGoogleWithForgedState(profile)

        expect(location).toContain('error=')
        expect(location).not.toContain('/dashboard')
        await expect(prisma.user.count({ where: { email: profile.email } })).resolves.toBe(0)
    })
})
