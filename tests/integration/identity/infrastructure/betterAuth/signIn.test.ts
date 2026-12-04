import { describe, expect, it } from "vitest";
import { auth } from "@/core/identity/container";
import { PasswordMother } from "../../../../shared/PasswordMother";
import { RegistrationMother } from "../../../../shared/RegistrationMother";

describe("Better Auth sign-in", () => {
    it("signs a registered user in with the right password", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: registration });

        const result = await auth.api.signInEmail({ body: { email: registration.email, password: registration.password } });

        expect(result.user.email).toBe(registration.email);
        expect(result.token).toBeTruthy();
    });

    it("rejects a wrong password", async () => {
        const registration = RegistrationMother.create();
        await auth.api.signUpEmail({ body: registration });

        await expect(auth.api.signInEmail({ body: { email: registration.email, password: PasswordMother.valid() } })).rejects.toMatchObject({
            body: expect.objectContaining({ code: "INVALID_EMAIL_OR_PASSWORD" }),
        });
    });
});
