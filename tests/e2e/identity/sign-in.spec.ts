import { expect, test } from '../shared/fixtures'
import { SignInPage } from './pages/SignInPage'

test('a registered user signs in to the requested page, is kept away from sign-in and reaches the dashboard from the landing', async ({ page, registeredUser }) => {
    const signInPage = new SignInPage(page)

    await signInPage.goto('/dashboard/anything')
    await signInPage.signIn(registeredUser.email, registeredUser.password)
    await expect(page).toHaveURL('/dashboard/anything')

    await signInPage.goto()
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/')
    await page.getByRole('link', { name: 'Go to dashboard' }).click()
    await expect(page).toHaveURL('/dashboard')
})
