import { createAuthClient } from 'better-auth/react'

type AuthResult = { error: { code?: string; message?: string } | null }

// Narrow on purpose: components take it as an optional prop so component tests can pass a fake without mocking modules.
export type AuthClient = {
    signUp: {
        email(input: { name: string; email: string; password: string; callbackURL?: string }): Promise<AuthResult>
    }
    signIn: {
        email(input: { email: string; password: string; callbackURL: string }): Promise<AuthResult>
        social(input: { provider: 'google'; callbackURL: string; errorCallbackURL: string }): Promise<AuthResult>
    }
    requestPasswordReset(input: { email: string; redirectTo: string }): Promise<AuthResult>
    resetPassword(input: { newPassword: string; token: string }): Promise<AuthResult>
    sendVerificationEmail(input: { email: string; callbackURL: string }): Promise<AuthResult>
    signOut(): Promise<unknown>
}

export const authClient: AuthClient = createAuthClient()
