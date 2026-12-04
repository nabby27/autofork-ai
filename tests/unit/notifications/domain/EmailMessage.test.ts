import { describe, expect, it } from "vitest";
import { EmailMessage } from "@/core/notifications/domain/EmailMessage";
import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";
import { EmailMessageMother } from "./EmailMessageMother";

describe("EmailMessage", () => {
    it("is created with a normalized recipient", () => {
        const primitives = EmailMessageMother.primitives({ to: "Ada@AutoFork.test" });

        expect(EmailMessage.create(primitives).toPrimitives()).toEqual({ ...primitives, to: "ada@autofork.test" });
    });

    it.each([
        ["an invalid recipient", { to: "not-an-email" }],
        ["an empty subject", { subject: "  " }],
        ["an empty HTML body", { html: "" }],
        ["an empty text body", { text: "" }],
    ])("rejects %s", (_, overrides) => {
        expect(() => EmailMessage.create(EmailMessageMother.primitives(overrides))).toThrow(InvalidValueError);
    });
});
