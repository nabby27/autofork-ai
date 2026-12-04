import { authorizationCodeFor } from '../../shared/FakeGoogleTokens'
import { GoogleProfileMother } from '../../shared/GoogleProfileMother'
import { expect, test } from '../shared/fixtures'
import { DashboardPage } from './pages/DashboardPage'
import { SignInPage } from './pages/SignInPage'

test('a visitor signs in with Google and lands on the dashboard', async ({ page }) => {
    const profile = GoogleProfileMother.create()
    // Google's consent screen sends the browser straight back to the callback; the server side is faked by fakeGoogleServer.
    await page.route('https://accounts.google.com/**', async (route) => {
        const authorization = new URL(route.request().url())
        const callback = new URL(authorization.searchParams.get('redirect_uri')!)
        callback.searchParams.set('code', authorizationCodeFor(profile))
        callback.searchParams.set('state', authorization.searchParams.get('state')!)
        await route.fulfill({ status: 302, headers: { location: callback.toString() } })
    })
    const signInPage = new SignInPage(page)

    await signInPage.goto()
    await signInPage.continueWithGoogle.click()

    await expect(page).toHaveURL('/dashboard')
    await expect(new DashboardPage(page).greeting(profile.name)).toBeVisible()
})
