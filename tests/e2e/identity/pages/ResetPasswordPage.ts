import type { Locator, Page } from "@playwright/test";

export class ResetPasswordPage {
    readonly password: Locator;
    readonly confirmPassword: Locator;
    readonly submit: Locator;

    constructor(private readonly page: Page) {
        this.password = page.getByLabel("New password", { exact: true });
        this.confirmPassword = page.getByLabel("Confirm new password", { exact: true });
        this.submit = page.getByRole("button", { name: "Change password" });
    }

    async open(url: string) {
        await this.page.goto(url);
    }

    async setNewPassword(password: string, confirmPassword = password) {
        await this.password.fill(password);
        await this.confirmPassword.fill(confirmPassword);
        await this.confirmPassword.blur();
        await this.submit.click();
    }
}
