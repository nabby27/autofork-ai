import { Email } from "@/core/shared/domain/Email";
import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";

export type EmailMessagePrimitives = {
    to: string;
    subject: string;
    html: string;
    text: string;
};

export class EmailMessage {
    private constructor(
        readonly to: Email,
        readonly subject: string,
        readonly html: string,
        readonly text: string,
    ) {}

    static create({ to, subject, html, text }: { to: Email | string; subject: string; html: string; text: string }): EmailMessage {
        if (!subject.trim()) {
            throw new InvalidValueError("An email needs a subject");
        }
        if (!html.trim() || !text.trim()) {
            throw new InvalidValueError("An email needs both an HTML and a plain-text body");
        }
        return new EmailMessage(typeof to === "string" ? Email.create(to) : to, subject.trim(), html, text);
    }

    toPrimitives(): EmailMessagePrimitives {
        return { to: this.to.value, subject: this.subject, html: this.html, text: this.text };
    }
}
