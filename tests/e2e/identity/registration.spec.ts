import { RegistrationMother } from "../../shared/RegistrationMother";
import { expect, test } from "../shared/fixtures";
import { DashboardPage } from "./pages/DashboardPage";
import { RegisterPage } from "./pages/RegisterPage";

test("a visitor registers, lands on the dashboard and receives the verification email", async ({ page, mailbox }) => {
    const registration = RegistrationMother.create();
    const registerPage = new RegisterPage(page);

    await registerPage.goto();
    await registerPage.register(registration);

    await expect(page).toHaveURL("/dashboard");
    await expect(new DashboardPage(page).greeting(registration.name)).toBeVisible();
    await mailbox.waitForLatest(registration.email, { subject: "Confirm your email for AutoFork" });
});
