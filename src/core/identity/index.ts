import 'server-only'
import { toNextJsHandler } from 'better-auth/next-js'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { SERVER_CONFIG } from '@/config/serverConfig'
import { auth, createGetCurrentUser } from './container'
import type { User } from './domain/User'

export type { User, UserPrimitives } from './domain/User'

export const authHandler = toNextJsHandler(auth)

const getCurrentUserUseCase = createGetCurrentUser(headers)

export const getCurrentUser = cache((): Promise<User | null> => getCurrentUserUseCase.run())

export async function requireCurrentUser(): Promise<User> {
    const user = await getCurrentUser()
    if (!user?.isEmailVerified()) {
        redirect(SERVER_CONFIG.AUTH_PATHS.SIGN_IN_PATH)
    }
    return user
}

export async function redirectIfSignedIn(): Promise<void> {
    if ((await getCurrentUser())?.isEmailVerified()) {
        redirect(SERVER_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH)
    }
}
