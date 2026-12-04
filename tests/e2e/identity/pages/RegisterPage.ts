import type { Locator, Page } from "@playwright/test";
import type { Registration } from "../../../shared/RegistrationMother";

export class RegisterPage {
    readonly name: Locator;
    readonly email: Locator;
    readonly password: Locator;
    readonly confirmPassword: Locator;
    readonly submit: Locator;

    constructor(private readonly page: Page) {
        this.name = page.getByLabel("Name", { exact: true });
        this.email = page.getByLabel("Email", { exact: true });
        this.password = page.getByLabel("Password", { exact: true });
        this.confirmPassword = page.getByLabel("Confirm password", { exact: true });
        this.submit = page.getByRole("button", { name: "Create account" });
    }

    async goto(redirectTo?: string) {
        await this.page.goto(redirectTo ? `/register?${new URLSearchParams({ redirectTo })}` : "/register");
    }

    async fill({ name, email, password }: Registration, confirmPassword = password) {
        await this.name.fill(name);
        await this.email.fill(email);
        await this.password.fill(password);
        await this.confirmPassword.fill(confirmPassword);
        await this.confirmPassword.blur();
    }

    async register(registration: Registration) {
        await this.fill(registration);
        await this.submit.click();
    }
}
