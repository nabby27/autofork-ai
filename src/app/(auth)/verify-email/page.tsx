import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { SERVER_CONFIG } from '@/config/serverConfig'
import { getCurrentUser } from '@/core/identity'
import { RedirectPath } from '@/core/identity/domain/RedirectPath'
import { LinkNoLongerWorks } from '../_components/LinkNoLongerWorks'

export const metadata: Metadata = { title: 'Confirm your email' }

type VerifyEmailPageProps = { searchParams: Promise<{ error?: string; redirectTo?: string }> }

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
    const { error, redirectTo } = await searchParams
    if (!error) {
        redirect(RedirectPath.fromUntrusted(redirectTo, SERVER_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH).value)
    }

    const signedIn = (await getCurrentUser())?.isEmailVerified() ?? false
    return (
        <LinkNoLongerWorks
            description="Email confirmation links expire after 24 hours or once they have been used. Your email has not been confirmed."
            action={
                signedIn
                    ? { label: 'Go to your dashboard', href: SERVER_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH }
                    : { label: 'Sign in', href: SERVER_CONFIG.AUTH_PATHS.SIGN_IN_PATH }
            }
        />
    )
}
