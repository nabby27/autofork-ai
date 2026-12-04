import { Mailbox } from "../../shared/Mailbox";
import { PasswordMother } from "../../shared/PasswordMother";
import { expect, test } from "../shared/fixtures";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { SignInPage } from "./pages/SignInPage";

test("a user recovers access: requests a link, sets a new password and signs in with it", async ({ page, registeredUser, mailbox }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    const newPassword = PasswordMother.valid();

    await forgotPasswordPage.goto();
    await forgotPasswordPage.requestReset(registeredUser.email);
    await expect(forgotPasswordPage.confirmation).toBeVisible();

    const resetEmail = await mailbox.waitForLatest(registeredUser.email, { subject: "Reset your AutoFork password" });
    await new ResetPasswordPage(page).open(Mailbox.linkIn(resetEmail));
    await new ResetPasswordPage(page).setNewPassword(newPassword);

    await expect(page).toHaveURL("/sign-in?passwordReset=1");
    await expect(page.getByRole("status")).toHaveText("Password changed. Sign in with your new password.");
    await new SignInPage(page).signIn(registeredUser.email, newPassword);
    await expect(page).toHaveURL("/dashboard");
});
