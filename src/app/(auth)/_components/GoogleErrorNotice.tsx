'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AuthErrorAlert } from './AuthErrorAlert'

const ACCOUNT_NOT_LINKED = 'account_not_linked'

export function GoogleErrorNotice() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const isPendingConfirmation = searchParams.get('error') === ACCOUNT_NOT_LINKED

    function dismiss() {
        const params = new URLSearchParams(searchParams)
        params.delete('error')
        const query = params.toString()
        router.replace(query ? `${pathname}?${query}` : pathname)
    }

    if (isPendingConfirmation) {
        return (
            <AuthErrorAlert title="This email is waiting for confirmation" onDismiss={dismiss}>
                <p>An AutoFork account with this email still needs its email confirmed. Open the link we sent to your inbox, then try Google again.</p>
            </AuthErrorAlert>
        )
    }

    return (
        <AuthErrorAlert title="Google sign-in did not complete" onDismiss={dismiss}>
            <p>The sign-in with Google was cancelled or failed. Please try again or use your email.</p>
        </AuthErrorAlert>
    )
}
