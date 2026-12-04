import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { GoogleErrorNotice } from '@/app/(auth)/_components/GoogleErrorNotice'
import { router, setCurrentUrl } from '../../_next/nextNavigationDouble'

describe('GoogleErrorNotice', () => {
    it('explains that Google sign-in did not complete', () => {
        render(<GoogleErrorNotice />)

        expect(screen.getByRole('alert')).toHaveTextContent('Google sign-in did not complete')
    })

    it('explains that an account with the same email is waiting for confirmation', () => {
        setCurrentUrl('/sign-in?error=account_not_linked')
        render(<GoogleErrorNotice />)

        expect(screen.getByRole('alert')).toHaveTextContent('This email is waiting for confirmation')
    })

    it('is dismissed by removing the error from the URL, keeping the destination', async () => {
        setCurrentUrl('/sign-in?redirectTo=%2Fdashboard&error=access_denied')
        render(<GoogleErrorNotice />)

        await userEvent.setup().click(screen.getByRole('button', { name: 'Dismiss' }))

        expect(router.replace).toHaveBeenCalledWith('/sign-in?redirectTo=%2Fdashboard')
    })
})
