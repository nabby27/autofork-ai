import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Header } from '@/app/(landing)/_components/Header'

describe('Header', () => {
    it('offers signing in and registering to a visitor without a session', () => {
        render(<Header isSignedIn={false} />)

        expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
        expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register')
        expect(screen.queryByRole('link', { name: 'Go to dashboard' })).not.toBeInTheDocument()
    })

    it('takes a signed-in user to the dashboard instead', () => {
        render(<Header isSignedIn />)

        expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute('href', '/dashboard')
        expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument()
    })

    it('no longer links to the source code', () => {
        render(<Header isSignedIn={false} />)

        expect(screen.queryByRole('link', { name: 'View source on GitHub' })).not.toBeInTheDocument()
    })
})
