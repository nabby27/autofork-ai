import { describe, expect, it } from "vitest";
import { PasswordPolicy } from "@/core/identity/domain/PasswordPolicy";
import { PasswordMother } from "../../../shared/PasswordMother";

describe("PasswordPolicy", () => {
    it("accepts a password with at least the minimum length", () => {
        expect(PasswordPolicy.isSatisfiedBy(PasswordMother.valid())).toBe(true);
        expect(PasswordPolicy.isSatisfiedBy("x".repeat(PasswordPolicy.MIN_LENGTH))).toBe(true);
    });

    it("rejects a password shorter than the minimum length", () => {
        expect(PasswordPolicy.isSatisfiedBy(PasswordMother.tooShort())).toBe(false);
        expect(PasswordPolicy.isSatisfiedBy("x".repeat(PasswordPolicy.MIN_LENGTH - 1))).toBe(false);
    });

    it("describes the requirement with the minimum length", () => {
        expect(PasswordPolicy.requirement).toBe(`Use at least ${PasswordPolicy.MIN_LENGTH} characters.`);
    });
});
