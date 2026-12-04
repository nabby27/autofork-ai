import { describe, expect, it } from "vitest";
import { auth } from "@/core/identity/container";
import { BetterAuthCurrentUserProvider } from "@/core/identity/infrastructure/BetterAuthCurrentUserProvider";
import { EmailMother } from "../../../../shared/EmailMother";
import { Mailbox } from "../../../../shared/Mailbox";
import { PasswordMother } from "../../../../shared/PasswordMother";
import { RegistrationMother } from "../../../../shared/RegistrationMother";
import { signInAndGetSessionHeaders, signUpAndGetSessionHeaders } from "./sessionHeaders";

const RESET_SUBJECT = "Reset your AutoFork password";

// Reset links look like /api/auth/reset-password/<token>?callbackURL=...
function resetTokenIn(link: string): string {
    return new URL(link).pathname.split("/").pop()!;
}

describe("Better Auth password reset", () => {
    it("sends the reset email to a known address", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: registration });

        await auth.api.requestPasswordReset({ body: { email: registration.email, redirectTo: "/reset-password" } });

        const email = await new Mailbox().waitForLatest(registration.email, { subject: RESET_SUBJECT });
        expect(Mailbox.linkIn(email)).toContain("/api/auth/reset-password/");
    });

    it("answers the same and sends nothing for an unknown address", async () => {
        const unknownEmail = EmailMother.random();

        const response = await auth.api.requestPasswordReset({ body: { email: unknownEmail, redirectTo: "/reset-password" } });

        expect(response.status).toBe(true);
        await new Promise((resolve) => setTimeout(resolve, 1_000));
        expect(await new Mailbox().emailsTo(unknownEmail)).toHaveLength(0);
    });

    it("changes the password and revokes every session", async () => {
        const registration = RegistrationMother.create();
        const signUpSession = await signUpAndGetSessionHeaders(registration);
        const otherDeviceSession = await signInAndGetSessionHeaders(registration.email, registration.password);
        await auth.api.requestPasswordReset({ body: { email: registration.email, redirectTo: "/reset-password" } });
        const resetEmail = await new Mailbox().waitForLatest(registration.email, { subject: RESET_SUBJECT });
        const newPassword = PasswordMother.valid();

        await auth.api.resetPassword({ body: { newPassword, token: resetTokenIn(Mailbox.linkIn(resetEmail)) } });

        for (const session of [signUpSession, otherDeviceSession]) {
            await expect(new BetterAuthCurrentUserProvider(auth, async () => session).current()).resolves.toBeNull();
        }
        await expect(auth.api.signInEmail({ body: { email: registration.email, password: registration.password } })).rejects.toBeDefined();
        await expect(auth.api.signInEmail({ body: { email: registration.email, password: newPassword } })).resolves.toBeDefined();
    });

    it("rejects an invalid token", async () => {
        await expect(auth.api.resetPassword({ body: { newPassword: PasswordMother.valid(), token: "not-a-real-token" } })).rejects.toMatchObject({
            body: expect.objectContaining({ code: "INVALID_TOKEN" }),
        });
    });
});
