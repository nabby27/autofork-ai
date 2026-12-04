import { describe, expect, it } from "vitest";
import { User } from "@/core/identity/domain/User";
import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";
import { UserMother } from "./UserMother";

describe("User", () => {
    it("is addressed by name", () => {
        const user = UserMother.create({ name: "Ada Lovelace" });

        expect(user.displayName()).toBe("Ada Lovelace");
    });

    it("is addressed by email when there is no name", () => {
        const user = UserMother.withoutName();

        expect(user.displayName()).toBe(user.email.value);
    });

    it.each([
        ["Ada Lovelace", "AL"],
        ["Ada Augusta King Lovelace", "AL"],
        ["ada", "A"],
    ])("takes the initials of %s", (name, initials) => {
        expect(UserMother.create({ name }).initials()).toBe(initials);
    });

    it("takes the email's first letter as initials when there is no name", () => {
        const user = UserMother.create({ name: "", email: "zoe@autofork.test" });

        expect(user.initials()).toBe("Z");
    });

    it("knows whether the email has been verified", () => {
        expect(UserMother.withUnverifiedEmail().isEmailVerified()).toBe(false);
        expect(UserMother.create({ emailVerified: true }).isEmailVerified()).toBe(true);
    });

    it("round-trips through plain data with a normalized email", () => {
        const primitives = UserMother.primitives({ email: "Ada@AutoFork.test" });

        expect(User.fromPrimitives(primitives).toPrimitives()).toEqual({ ...primitives, email: "ada@autofork.test" });
    });

    it("rejects an invalid email", () => {
        expect(() => UserMother.create({ email: "not-an-email" })).toThrow(InvalidValueError);
    });
});
