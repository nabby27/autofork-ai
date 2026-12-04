import { faker } from "@faker-js/faker";
import { describe, expect, it } from "vitest";
import { SendPasswordReset } from "@/core/identity/application/SendPasswordReset";
import { FakeEmailRenderer } from "../../notifications/infrastructure/FakeEmailRenderer";
import { InMemoryMailer } from "../../notifications/infrastructure/InMemoryMailer";
import { UserMother } from "../domain/UserMother";

function setUp() {
    const mailer = new InMemoryMailer();
    return { mailer, useCase: new SendPasswordReset(new FakeEmailRenderer(), mailer) };
}

describe("SendPasswordReset", () => {
    it("sends the password reset email with the link to the user", async () => {
        const { mailer, useCase } = setUp();
        const user = UserMother.primitives();
        const url = faker.internet.url();

        await useCase.run({ user, url });

        const sent = mailer.lastSentTo(user.email);
        expect(sent?.subject).toBe("password-reset");
        expect(sent?.text).toBe(`Hi ${user.name}: ${url}`);
        expect(mailer.sent).toHaveLength(1);
    });

    it("greets the user by email when the account has no name", async () => {
        const { mailer, useCase } = setUp();
        const user = UserMother.primitives({ name: "  " });

        await useCase.run({ user, url: faker.internet.url() });

        expect(mailer.lastSentTo(user.email)?.text).toContain(`Hi ${user.email}`);
    });
});
