import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import { SERVER_CONFIG } from '@/config/serverConfig'
import { emailRenderer, mailer } from '@/core/notifications/container'
import { prisma } from '@/core/shared/infrastructure/prisma/prismaClient'
import { SendEmailVerification } from '../../application/SendEmailVerification'
import { PasswordPolicy } from '../../domain/PasswordPolicy'
import type { UserPrimitives } from '../../domain/User'
import { SendPasswordReset } from '../../application/SendPasswordReset'

const sendEmailVerification = new SendEmailVerification(emailRenderer, mailer)
const sendPasswordReset = new SendPasswordReset(emailRenderer, mailer)

// Emails are sent without awaiting, so response times do not reveal whether an account exists.
function inBackground(task: Promise<void>) {
    task.catch((error) => console.error('[auth] Background email task failed', error))
}

type BetterAuthUser = { id: string; name: string; email: string; emailVerified: boolean; image?: string | null }

function toUserPrimitives({ id, name, email, emailVerified, image }: BetterAuthUser): UserPrimitives {
    return { id, name, email, emailVerified, image: image ?? null }
}

export const auth = betterAuth({
    appName: 'AutoFork',
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: {
        enabled: true,
        // Required so Google sign-in can always link to an existing account: Better Auth refuses to link to unverified ones.
        requireEmailVerification: true,
        minPasswordLength: PasswordPolicy.MIN_LENGTH,
        resetPasswordTokenExpiresIn: 60 * 60,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, url }) => {
            inBackground(sendPasswordReset.run({ user: toUserPrimitives(user), url }))
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        autoSignInAfterVerification: true,
        expiresIn: 60 * 60 * 24,
        sendVerificationEmail: async ({ user, url }) => {
            inBackground(sendEmailVerification.run({ user: toUserPrimitives(user), url }))
        },
    },
    socialProviders: {
        google: {
            clientId: SERVER_CONFIG.AUTH.GOOGLE_CLIENT_ID,
            clientSecret: SERVER_CONFIG.AUTH.GOOGLE_CLIENT_SECRET,
        },
    },
    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ['google'],
        },
    },
    // Must stay last: lets auth.api calls from server code set cookies.
    plugins: [nextCookies()],
})

export type AuthSession = typeof auth.$Infer.Session
