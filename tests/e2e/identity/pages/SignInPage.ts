import type { Locator, Page } from '@playwright/test'

export class SignInPage {
    readonly email: Locator
    readonly password: Locator
    readonly submit: Locator
    readonly continueWithGoogle: Locator

    constructor(private readonly page: Page) {
        this.email = page.getByLabel('Email', { exact: true })
        this.password = page.getByLabel('Password', { exact: true })
        this.submit = page.getByRole('button', { name: 'Sign in', exact: true })
        this.continueWithGoogle = page.getByRole('button', { name: 'Continue with Google' })
    }

    async goto(redirectTo?: string) {
        await this.page.goto(redirectTo ? `/sign-in?${new URLSearchParams({ redirectTo })}` : '/sign-in')
    }

    async signIn(email: string, password: string) {
        await this.email.fill(email)
        await this.password.fill(password)
        await this.password.blur()
        await this.submit.click()
    }
}
