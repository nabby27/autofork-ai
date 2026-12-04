import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { RegisterForm } from '@/app/(auth)/register/_components/RegisterForm'
import { EmailMother } from '../../../shared/EmailMother'
import { PasswordMother } from '../../../shared/PasswordMother'
import { RegistrationMother, type Registration } from '../../../shared/RegistrationMother'
import { FakeAuthClient } from '../../_auth/FakeAuthClient'

function renderForm({ redirectTo = null, authClient = new FakeAuthClient() }: { redirectTo?: string | null; authClient?: FakeAuthClient } = {}) {
    render(<RegisterForm redirectTo={redirectTo} authClient={authClient} />)
    return { authClient, user: userEvent.setup() }
}

async function fill(user: ReturnType<typeof userEvent.setup>, { name, email, password }: Registration, confirmPassword = password) {
    await user.type(screen.getByLabelText('Name'), name)
    await user.type(screen.getByLabelText('Email'), email)
    await user.type(screen.getByLabelText('Password'), password)
    await user.type(screen.getByLabelText('Confirm password'), confirmPassword)
    await user.tab()
}

const submitButton = () => screen.getByRole('button', { name: 'Create account' })

describe('RegisterForm', () => {
    it('keeps the submit button disabled until every field is valid', async () => {
        const { user } = renderForm()
        expect(submitButton()).toBeDisabled()

        await fill(user, RegistrationMother.create())

        expect(submitButton()).toBeEnabled()
    })

    it('shows an inline error for each invalid field once it has been left', async () => {
        const { user } = renderForm()

        await fill(user, RegistrationMother.create({ email: EmailMother.invalid(), password: PasswordMother.tooShort() }), PasswordMother.valid())

        expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
        expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument()
        expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
        expect(submitButton()).toBeDisabled()
    })

    it('signs the user up and asks them to confirm their email', async () => {
        const { user, authClient } = renderForm({ redirectTo: '/dashboard/welcome' })
        const registration = RegistrationMother.create()

        await fill(user, registration)
        await user.click(submitButton())

        expect(authClient.callsTo('signUp.email')).toEqual([{ ...registration, callbackURL: '/verify-email?redirectTo=%2Fdashboard%2Fwelcome' }])
        expect(screen.getByRole('heading', { name: 'Check your inbox' })).toBeInTheDocument()
        expect(screen.getByText(registration.email)).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Create account' })).not.toBeInTheDocument()
    })

    it('never puts an unsafe destination in the verification link', async () => {
        const { user, authClient } = renderForm({ redirectTo: 'https://evil.example' })

        await fill(user, RegistrationMother.create())
        await user.click(submitButton())

        expect(authClient.callsTo('signUp.email')[0]).toMatchObject({ callbackURL: '/verify-email' })
    })

    it('shows an error when sign-up fails, and it can be dismissed', async () => {
        const authClient = new FakeAuthClient().failWith('signUp.email', 'INTERNAL_SERVER_ERROR')
        const { user } = renderForm({ authClient })

        await fill(user, RegistrationMother.create())
        await user.click(submitButton())
        expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong while creating your account.')

        await user.click(screen.getByRole('button', { name: 'Dismiss' }))

        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
})
