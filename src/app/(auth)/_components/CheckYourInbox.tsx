'use client'

import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { authClient as defaultAuthClient, type AuthClient } from '@/app/_auth/authClient'
import { Button } from '@/shadcn/components/ui/button'

type CheckYourInboxProps = {
    email: string
    callbackURL: string
    authClient?: AuthClient
}

type ResendState = 'idle' | 'sending' | 'sent' | 'failed'

export function CheckYourInbox({ email, callbackURL, authClient = defaultAuthClient }: CheckYourInboxProps) {
    const [resend, setResend] = useState<ResendState>('idle')

    async function resendEmail() {
        setResend('sending')
        const { error } = await authClient.sendVerificationEmail({ email, callbackURL })
        setResend(error ? 'failed' : 'sent')
    }

    return (
        <div className="text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                <MailCheck className="size-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Check your inbox</h1>
            <p className="mt-2 text-sm text-gray-600">
                We sent a confirmation link to <span className="font-medium text-gray-900">{email}</span>. Open it to finish signing in. The
                link works for 24 hours.
            </p>
            <div role="status" className="mt-6 text-sm">
                {resend === 'sent' && <p className="text-green-700">Sent. Check your inbox and spam folder.</p>}
                {resend === 'failed' && <p className="text-red-600">We could not send the email. Please try again in a moment.</p>}
            </div>
            <Button variant="outline" className="mt-2" disabled={resend === 'sending'} onClick={resendEmail}>
                {resend === 'sending' ? 'Sending email' : 'Resend email'}
            </Button>
        </div>
    )
}
