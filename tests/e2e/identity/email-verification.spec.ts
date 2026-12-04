import { Mailbox } from "../../shared/Mailbox";
import { expect, test } from "../shared/fixtures";

test("the verification link confirms the email and opens the dashboard", async ({ page, registeredUser, mailbox }) => {
    const verification = await mailbox.waitForLatest(registeredUser.email, { subject: "Confirm your email for AutoFork" });

    await page.goto(Mailbox.linkIn(verification));

    await expect(page).toHaveURL("/dashboard");
    const session = await (await page.request.get("/api/auth/get-session")).json();
    expect(session.user).toMatchObject({ email: registeredUser.email, emailVerified: true });
});
