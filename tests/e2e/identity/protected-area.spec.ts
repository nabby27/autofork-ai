import { expect, test } from "../shared/fixtures";
import { DashboardPage } from "./pages/DashboardPage";
import { SignInPage } from "./pages/SignInPage";

test("the dashboard is only reachable with a session, before signing in and after signing out", async ({ page, registeredUser }) => {
    const dashboard = new DashboardPage(page);

    await dashboard.goto();
    await expect(page).toHaveURL("/sign-in?redirectTo=%2Fdashboard");

    await new SignInPage(page).signIn(registeredUser.email, registeredUser.password);
    await expect(dashboard.greeting(registeredUser.name)).toBeVisible();

    await dashboard.signOut();
    await expect(page).toHaveURL("/sign-in");
    await dashboard.goto();
    await expect(page).toHaveURL("/sign-in?redirectTo=%2Fdashboard");
});

test("on mobile the sidebar opens as a panel from the menu button @mobile", async ({ signedInPage, registeredUser }) => {
    const dashboard = new DashboardPage(signedInPage);

    await dashboard.goto();
    await expect(dashboard.userMenuButton).toBeHidden();

    await dashboard.toggleSidebarButton.click();

    await expect(signedInPage.getByRole("dialog")).toBeVisible();
    await expect(dashboard.userMenuButton).toContainText(registeredUser.name);
});
