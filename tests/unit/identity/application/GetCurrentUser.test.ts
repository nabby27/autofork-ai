import { describe, expect, it } from "vitest";
import { GetCurrentUser } from "@/core/identity/application/GetCurrentUser";
import { UserMother } from "../domain/UserMother";
import { FakeCurrentUserProvider } from "../infrastructure/FakeCurrentUserProvider";

describe("GetCurrentUser", () => {
    it("returns the signed-in user", async () => {
        const user = UserMother.withUnverifiedEmail();
        const useCase = new GetCurrentUser(FakeCurrentUserProvider.signedIn(user));

        await expect(useCase.run()).resolves.toBe(user);
    });

    it("returns null when nobody is signed in", async () => {
        const useCase = new GetCurrentUser(FakeCurrentUserProvider.anonymous());

        await expect(useCase.run()).resolves.toBeNull();
    });
});
