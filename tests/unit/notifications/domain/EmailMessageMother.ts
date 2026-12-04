import { faker } from "@faker-js/faker";
import { EmailMessage, type EmailMessagePrimitives } from "@/core/notifications/domain/EmailMessage";
import { EmailMother } from "../../../shared/EmailMother";

export class EmailMessageMother {
    static primitives(overrides: Partial<EmailMessagePrimitives> = {}): EmailMessagePrimitives {
        const text = faker.lorem.paragraph();
        return {
            to: EmailMother.random(),
            subject: faker.lorem.sentence(),
            html: `<p>${text}</p>`,
            text,
            ...overrides,
        };
    }

    static create(overrides: Partial<EmailMessagePrimitives> = {}): EmailMessage {
        return EmailMessage.create(this.primitives(overrides));
    }
}
