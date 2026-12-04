import type { Locator, Page } from "@playwright/test";

export class DashboardPage {
    readonly userMenuButton: Locator;
    readonly signOutItem: Locator;
    readonly toggleSidebarButton: Locator;

    constructor(private readonly page: Page) {
        this.userMenuButton = page.getByRole("button", { name: "Open user menu" });
        this.signOutItem = page.getByRole("menuitem", { name: "Sign out" });
        this.toggleSidebarButton = page.getByRole("button", { name: "Toggle sidebar" });
    }

    async goto() {
        await this.page.goto("/dashboard");
    }

    greeting(name: string): Locator {
        return this.page.getByRole("heading", { name: `Welcome, ${name}` });
    }

    async signOut() {
        await this.userMenuButton.click();
        await this.signOutItem.click();
    }
}
