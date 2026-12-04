import { describe, expect, it } from "vitest";
import { auth } from "@/core/identity/container";
import { prisma } from "@/core/shared/infrastructure/prisma/prismaClient";
import { Mailbox } from "../../../../shared/Mailbox";
import { RegistrationMother } from "../../../../shared/RegistrationMother";

describe("Better Auth sign-up", () => {
    it("creates the user with a hashed password and sends the verification email", async () => {
        const registration = RegistrationMother.create();

        await auth.api.signUpEmail({ body: { ...registration, callbackURL: "/verify-email" } });

        const user = await prisma.user.findUniqueOrThrow({ where: { email: registration.email }, include: { accounts: true } });
        expect(user).toMatchObject({ name: registration.name, emailVerified: false });
        expect(user.accounts).toHaveLength(1);
        expect(user.accounts[0].providerId).toBe("credential");
        expect(user.accounts[0].password).toBeTruthy();
        expect(user.accounts[0].password).not.toContain(registration.password);

        const email = await new Mailbox().waitForLatest(registration.email);
        expect(email.subject).toBe("Confirm your email for AutoFork");
        expect(Mailbox.linkIn(email)).toContain("/api/auth/verify-email?token=");
    });

    it("rejects an email already in use without creating a second account", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: registration });

        await expect(auth.api.signUpEmail({ body: RegistrationMother.create({ email: registration.email }) })).rejects.toMatchObject({
            body: expect.objectContaining({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }),
        });
        await expect(prisma.user.count({ where: { email: registration.email } })).resolves.toBe(1);
    });

    it("rejects a password that breaks the password policy", async () => {
        await expect(auth.api.signUpEmail({ body: RegistrationMother.create({ password: "short" }) })).rejects.toMatchObject({
            body: expect.objectContaining({ code: "PASSWORD_TOO_SHORT" }),
        });
    });
});
