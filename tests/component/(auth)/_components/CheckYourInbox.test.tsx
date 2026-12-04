import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CheckYourInbox } from '@/app/(auth)/_components/CheckYourInbox'
import { EmailMother } from '../../../shared/EmailMother'
import { FakeAuthClient } from '../../_auth/FakeAuthClient'

describe('CheckYourInbox', () => {
    it('resends the verification email to the same destination and confirms it', async () => {
        const authClient = new FakeAuthClient()
        const email = EmailMother.random()
        render(<CheckYourInbox email={email} callbackURL="/verify-email?redirectTo=%2Fdashboard" authClient={authClient} />)

        await userEvent.setup().click(screen.getByRole('button', { name: 'Resend email' }))

        expect(authClient.callsTo('sendVerificationEmail')).toEqual([{ email, callbackURL: '/verify-email?redirectTo=%2Fdashboard' }])
        expect(screen.getByRole('status')).toHaveTextContent('Sent. Check your inbox and spam folder.')
    })

    it('says so when the email could not be resent', async () => {
        const authClient = new FakeAuthClient().failWith('sendVerificationEmail', 'TOO_MANY_REQUESTS')
        render(<CheckYourInbox email={EmailMother.random()} callbackURL="/verify-email" authClient={authClient} />)

        await userEvent.setup().click(screen.getByRole('button', { name: 'Resend email' }))

        expect(screen.getByRole('status')).toHaveTextContent('We could not send the email.')
    })
})
