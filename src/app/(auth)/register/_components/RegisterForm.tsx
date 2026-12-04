'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { authClient as defaultAuthClient, type AuthClient } from '@/app/_auth/authClient'
import { emailVerifiedDestination } from '@/app/_auth/authLinks'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shadcn/components/ui/form'
import { Input } from '@/shadcn/components/ui/input'
import { AuthErrorAlert } from '../../_components/AuthErrorAlert'
import { PasswordPolicy } from '@/core/identity/domain/PasswordPolicy'
import { confirmPasswordField, emailField, nameField, passwordField, passwordsMatch } from '../../_components/authFields'
import { BusyButton } from '../../_components/BusyButton'
import { CheckYourInbox } from '../../_components/CheckYourInbox'
import { PasswordInput } from '../../_components/PasswordInput'

const registerSchema = z
    .object({ name: nameField, email: emailField, password: passwordField, confirmPassword: confirmPasswordField })
    .refine(...passwordsMatch)

type RegisterValues = z.infer<typeof registerSchema>
export function RegisterForm({ redirectTo, authClient = defaultAuthClient }: { redirectTo: string | null; authClient?: AuthClient }) {
    const [failed, setFailed] = useState(false)
    const [pendingEmail, setPendingEmail] = useState<string | null>(null)
    const form = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onTouched',
        defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    })
    const { isSubmitting, isValid } = form.formState

    async function onSubmit({ name, email, password }: RegisterValues) {
        setFailed(false)
        // An email already in use gets the same answer, so the page does not reveal which emails are registered.
        const { error } = await authClient.signUp.email({ name, email, password, callbackURL: emailVerifiedDestination(redirectTo) })
        if (error) {
            setFailed(true)
            return
        }
        setPendingEmail(email)
    }

    if (pendingEmail) {
        return <CheckYourInbox email={pendingEmail} callbackURL={emailVerifiedDestination(redirectTo)} authClient={authClient} />
    }

    return (
        <>
            {failed && (
                <AuthErrorAlert title="Sign up failed" onDismiss={() => setFailed(false)}>
                    <p>Something went wrong while creating your account. Please try again.</p>
                </AuthErrorAlert>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl>
                                    <Input autoComplete="name" placeholder="Your name" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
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
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <PasswordInput autoComplete="new-password" {...field} />
                                </FormControl>
                                <FormDescription>At least {PasswordPolicy.MIN_LENGTH} characters.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirm password</FormLabel>
                                <FormControl>
                                    <PasswordInput autoComplete="new-password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <BusyButton type="submit" busy={isSubmitting} busyLabel="Creating account" disabled={!isValid}>
                        Create account
                    </BusyButton>
                </form>
            </Form>
        </>
    )
}
