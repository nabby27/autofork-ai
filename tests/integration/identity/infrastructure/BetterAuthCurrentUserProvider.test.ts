import { describe, expect, it } from "vitest";
import { auth } from "@/core/identity/container";
import { BetterAuthCurrentUserProvider } from "@/core/identity/infrastructure/BetterAuthCurrentUserProvider";
import { prisma } from "@/core/shared/infrastructure/prisma/prismaClient";
import { RegistrationMother } from "../../../shared/RegistrationMother";
import { signUpAndGetSessionHeaders } from "./betterAuth/sessionHeaders";

function providerFor(headers: Headers) {
    return new BetterAuthCurrentUserProvider(auth, async () => headers);
}

describe("BetterAuthCurrentUserProvider", () => {
    it("returns the user of a valid session", async () => {
        const registration = RegistrationMother.create();
        const headers = await signUpAndGetSessionHeaders(registration);

        const user = await providerFor(headers).current();

        expect(user?.toPrimitives()).toMatchObject({ name: registration.name, email: registration.email, emailVerified: false, image: null });
    });

    it("returns null when there is no session cookie", async () => {
        await expect(providerFor(new Headers()).current()).resolves.toBeNull();
    });

    it("returns null when the session has expired", async () => {
        const registration = RegistrationMother.create();
        const headers = await signUpAndGetSessionHeaders(registration);
        await prisma.session.updateMany({
            where: { user: { email: registration.email } },
            data: { expiresAt: new Date(Date.now() - 60_000) },
        });

        await expect(providerFor(headers).current()).resolves.toBeNull();
    });

    it("returns null when the session has been revoked", async () => {
        const registration = RegistrationMother.create();
        const headers = await signUpAndGetSessionHeaders(registration);
        await prisma.session.deleteMany({ where: { user: { email: registration.email } } });

        await expect(providerFor(headers).current()).resolves.toBeNull();
    });

    it("returns null for a forged session cookie", async () => {
        const forged = new Headers({ cookie: "better-auth.session_token=forged.token" });

        await expect(providerFor(forged).current()).resolves.toBeNull();
    });
});
