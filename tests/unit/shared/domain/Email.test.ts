import { describe, expect, it } from "vitest";
import { Email } from "@/core/shared/domain/Email";
import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";
import { EmailMother } from "../../../shared/EmailMother";

describe("Email", () => {
    it("normalizes the address so the same address compares equal", () => {
        const address = EmailMother.random();

        const email = Email.create(`  ${address.toUpperCase()} `);

        expect(email.value).toBe(address);
        expect(email.equals(Email.create(address))).toBe(true);
    });

    it("rejects an invalid address", () => {
        const invalid = EmailMother.invalid();

        expect(() => Email.create(invalid)).toThrow(InvalidValueError);
        expect(Email.isValid(invalid)).toBe(false);
    });

    it("accepts a valid address", () => {
        expect(Email.isValid(EmailMother.random())).toBe(true);
    });
});
