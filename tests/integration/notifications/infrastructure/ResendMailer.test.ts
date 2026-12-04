import { beforeAll, describe, expect, it, vi } from "vitest";
import { ResendMailer } from "@/core/notifications/infrastructure/ResendMailer";
import { EmailMessageMother } from "../../../unit/notifications/domain/EmailMessageMother";

// Resend's official test recipients: they exercise the real API without hurting domain reputation.
const DELIVERED = "delivered@resend.dev";

describe("ResendMailer", () => {
    let apiKey: string;
    let from: string;

    beforeAll(() => {
        apiKey = process.env.RESEND_API_KEY ?? "";
        from = process.env.EMAIL_FROM ?? "";
        if (!apiKey) {
            throw new Error("RESEND_API_KEY is missing in .env.test.local: the ResendMailer integration test needs a real Resend API key.");
        }
    });

    it("sends an email that Resend accepts", async () => {
        const logger = { error: vi.fn() };
        const mailer = new ResendMailer(apiKey, from, logger);

        await mailer.send(EmailMessageMother.create({ to: DELIVERED }));

        expect(logger.error).not.toHaveBeenCalled();
    });

    it("logs a rejected email without throwing", async () => {
        const logger = { error: vi.fn() };
        const mailer = new ResendMailer("re_invalid_key", from, logger);

        await expect(mailer.send(EmailMessageMother.create({ to: DELIVERED }))).resolves.toBeUndefined();

        expect(logger.error).toHaveBeenCalledOnce();
    });
});
