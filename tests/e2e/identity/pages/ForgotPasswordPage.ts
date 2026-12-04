import type { Locator, Page } from "@playwright/test";

export class ForgotPasswordPage {
    readonly email: Locator;
    readonly submit: Locator;
    readonly confirmation: Locator;

    constructor(private readonly page: Page) {
        this.email = page.getByLabel("Email", { exact: true });
        this.submit = page.getByRole("button", { name: "Send reset link" });
        this.confirmation = page.getByRole("status").filter({ hasText: "Check your inbox" });
    }

    async goto() {
        await this.page.goto("/forgot-password");
    }

    async requestReset(email: string) {
        await this.email.fill(email);
        await this.email.blur();
        await this.submit.click();
    }
}
