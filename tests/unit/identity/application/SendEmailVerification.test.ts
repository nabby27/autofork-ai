import { faker } from "@faker-js/faker";
import { describe, expect, it } from "vitest";
import { SendEmailVerification } from "@/core/identity/application/SendEmailVerification";
import { FakeEmailRenderer } from "../../notifications/infrastructure/FakeEmailRenderer";
import { InMemoryMailer } from "../../notifications/infrastructure/InMemoryMailer";
import { UserMother } from "../domain/UserMother";

function setUp() {
    const mailer = new InMemoryMailer();
    return { mailer, useCase: new SendEmailVerification(new FakeEmailRenderer(), mailer) };
}

describe("SendEmailVerification", () => {
    it("sends the verification email with the link to the user", async () => {
        const { mailer, useCase } = setUp();
        const user = UserMother.primitives();
        const url = faker.internet.url();

        await useCase.run({ user, url });

        const sent = mailer.lastSentTo(user.email);
        expect(sent?.subject).toBe("email-verification");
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
