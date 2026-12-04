import { expect, test } from "../shared/fixtures";
import { SignInPage } from "./pages/SignInPage";

test("a registered user signs in to the requested page and is kept away from sign-in afterwards", async ({ page, registeredUser }) => {
    const signInPage = new SignInPage(page);

    await signInPage.goto("/dashboard/anything");
    await signInPage.signIn(registeredUser.email, registeredUser.password);
    await expect(page).toHaveURL("/dashboard/anything");

    await signInPage.goto();
    await expect(page).toHaveURL("/dashboard");
});
