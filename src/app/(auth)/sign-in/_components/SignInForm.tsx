'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { authClient as defaultAuthClient, type AuthClient } from '@/app/_auth/authClient'
import { emailVerifiedDestination, withRedirectTo } from '@/app/_auth/authLinks'
import { CLIENT_CONFIG } from '@/config/clientConfig'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shadcn/components/ui/form'
import { Input } from '@/shadcn/components/ui/input'
import { AuthErrorAlert } from '../../_components/AuthErrorAlert'
import { emailField } from '../../_components/authFields'
import { BusyButton } from '../../_components/BusyButton'
import { CheckYourInbox } from '../../_components/CheckYourInbox'
import { PasswordInput } from '../../_components/PasswordInput'

const signInSchema = z.object({
    email: emailField,
    password: z.string().min(1, 'Enter your password.'),
})

type SignInValues = z.infer<typeof signInSchema>
type SignInError = 'wrong-credentials' | 'unknown'

export function SignInForm({ redirectTo, authClient = defaultAuthClient }: { redirectTo: string | null; authClient?: AuthClient }) {
    const [error, setError] = useState<SignInError | null>(null)
    const [pendingEmail, setPendingEmail] = useState<string | null>(null)
    const form = useForm<SignInValues>({
        resolver: zodResolver(signInSchema),
        mode: 'onTouched',
        defaultValues: { email: '', password: '' },
    })
    const { isSubmitting, isValid } = form.formState

    async function onSubmit({ email, password }: SignInValues) {
        setError(null)
        // On success Better Auth navigates to callbackURL; when the email is not verified it also sends a new link pointing there.
        const { error } = await authClient.signIn.email({ email, password, callbackURL: emailVerifiedDestination(redirectTo) })
        if (error?.code === 'EMAIL_NOT_VERIFIED') {
            setPendingEmail(email)
            return
        }
        if (error) {
            setError(error.code === 'INVALID_EMAIL_OR_PASSWORD' ? 'wrong-credentials' : 'unknown')
        }
    }

    if (pendingEmail) {
        return <CheckYourInbox email={pendingEmail} callbackURL={emailVerifiedDestination(redirectTo)} authClient={authClient} />
    }

    return (
        <>
            {error && (
                <AuthErrorAlert title="Sign in failed" onDismiss={() => setError(null)}>
                    <p>
                        {error === 'wrong-credentials' ? 'Wrong email or password.' : 'Something went wrong while signing in. Please try again.'}{' '}
                        If you do not have an account yet,{' '}
                        <Link href={withRedirectTo(CLIENT_CONFIG.AUTH_PATHS.REGISTER_PATH, redirectTo)} className="font-medium underline">
                            create one
                        </Link>
                        .
                    </p>
                </AuthErrorAlert>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>Password</FormLabel>
                                    <Link href="/forgot-password" className="text-xs font-medium text-purple-600 hover:text-purple-700 hover:underline">
                                        Forgot password?
                                    </Link>
                                </div>
                                <FormControl>
                                    <PasswordInput autoComplete="current-password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <BusyButton type="submit" busy={isSubmitting} busyLabel="Signing in" disabled={!isValid}>
                        Sign in
                    </BusyButton>
                </form>
            </Form>
        </>
    )
}
