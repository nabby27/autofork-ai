import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SignInForm } from '@/app/(auth)/sign-in/_components/SignInForm'
import { EmailMother } from '../../../shared/EmailMother'
import { PasswordMother } from '../../../shared/PasswordMother'
import { FakeAuthClient } from '../../_auth/FakeAuthClient'

function renderForm({ redirectTo = null, authClient = new FakeAuthClient() }: { redirectTo?: string | null; authClient?: FakeAuthClient } = {}) {
    render(<SignInForm redirectTo={redirectTo} authClient={authClient} />)
    return { authClient, user: userEvent.setup() }
}

async function signIn(user: ReturnType<typeof userEvent.setup>, email: string, password: string) {
    await user.type(screen.getByLabelText('Email'), email)
    await user.type(screen.getByLabelText('Password'), password)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('SignInForm', () => {
    it('keeps the submit button disabled while the email is invalid', async () => {
        const { user } = renderForm()

        await user.type(screen.getByLabelText('Email'), EmailMother.invalid())
        await user.type(screen.getByLabelText('Password'), PasswordMother.valid())

        expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled()
        expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    })

    it('signs the user in towards the requested destination', async () => {
        const { user, authClient } = renderForm({ redirectTo: '/dashboard/anything' })
        const email = EmailMother.random()
        const password = PasswordMother.valid()

        await signIn(user, email, password)

        expect(authClient.callsTo('signIn.email')).toEqual([{ email, password, callbackURL: '/verify-email?redirectTo=%2Fdashboard%2Fanything' }])
    })

    it('asks a user whose email is not verified to check their inbox', async () => {
        const authClient = new FakeAuthClient().failWith('signIn.email', 'EMAIL_NOT_VERIFIED')
        const { user } = renderForm({ authClient })
        const email = EmailMother.random()

        await signIn(user, email, PasswordMother.valid())

        expect(screen.getByRole('heading', { name: 'Check your inbox' })).toBeInTheDocument()
        expect(screen.getByText(email)).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('explains wrong credentials and links to registration, keeping the destination', async () => {
        const authClient = new FakeAuthClient().failWith('signIn.email', 'INVALID_EMAIL_OR_PASSWORD')
        const { user } = renderForm({ redirectTo: '/dashboard/anything', authClient })

        await signIn(user, EmailMother.random(), PasswordMother.valid())

        expect(screen.getByRole('alert')).toHaveTextContent('Wrong email or password.')
        expect(screen.getByRole('link', { name: 'create one' })).toHaveAttribute('href', '/register?redirectTo=%2Fdashboard%2Fanything')
    })

    it('lets the user dismiss the error', async () => {
        const authClient = new FakeAuthClient().failWith('signIn.email', 'INVALID_EMAIL_OR_PASSWORD')
        const { user } = renderForm({ authClient })

        await signIn(user, EmailMother.random(), PasswordMother.valid())
        await user.click(screen.getByRole('button', { name: 'Dismiss' }))

        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('links to password recovery', () => {
        renderForm()

        expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password')
    })
})
