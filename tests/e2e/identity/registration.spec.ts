import { Mailbox } from '../../shared/Mailbox'
import { RegistrationMother } from '../../shared/RegistrationMother'
import { expect, test, VERIFY_SUBJECT } from '../shared/fixtures'
import { DashboardPage } from './pages/DashboardPage'
import { RegisterPage } from './pages/RegisterPage'

test('a visitor registers, confirms their email from the link and lands on the dashboard', async ({ page, mailbox }) => {
    const registration = RegistrationMother.create()
    const registerPage = new RegisterPage(page)

    await registerPage.goto()
    await registerPage.register(registration)
    await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible()

    const verification = await mailbox.waitForLatest(registration.email, { subject: VERIFY_SUBJECT })
    await page.goto(Mailbox.linkIn(verification))

    await expect(page).toHaveURL('/dashboard')
    await expect(new DashboardPage(page).greeting(registration.name)).toBeVisible()
})
