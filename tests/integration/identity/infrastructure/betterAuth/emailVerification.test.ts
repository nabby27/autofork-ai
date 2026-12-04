import { describe, expect, it } from "vitest";
import { auth } from "@/core/identity/container";
import { prisma } from "@/core/shared/infrastructure/prisma/prismaClient";
import { Mailbox } from "../../../../shared/Mailbox";
import { RegistrationMother } from "../../../../shared/RegistrationMother";

const VERIFY_SUBJECT = "Confirm your email for AutoFork";

describe("Better Auth email verification", () => {
    it("verifies the email with the token from the verification link", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: { ...registration, callbackURL: "/verify-email" } });
        const verification = await new Mailbox().waitForLatest(registration.email, { subject: VERIFY_SUBJECT });
        const token = new URL(Mailbox.linkIn(verification)).searchParams.get("token")!;

        await auth.api.verifyEmail({ query: { token } });

        const user = await prisma.user.findUniqueOrThrow({ where: { email: registration.email } });
        expect(user.emailVerified).toBe(true);
    });

    it("rejects an invalid token and leaves the email unverified", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: registration });

        await expect(auth.api.verifyEmail({ query: { token: "not-a-real-token" } })).rejects.toBeDefined();

        const user = await prisma.user.findUniqueOrThrow({ where: { email: registration.email } });
        expect(user.emailVerified).toBe(false);
    });
});
