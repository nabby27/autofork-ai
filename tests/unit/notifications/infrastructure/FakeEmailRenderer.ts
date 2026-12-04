import { EmailMessage } from "@/core/notifications/domain/EmailMessage";
import type { EmailRenderer } from "@/core/notifications/domain/EmailRenderer";
import type { TransactionalEmail } from "@/core/notifications/domain/TransactionalEmail";

export class FakeEmailRenderer implements EmailRenderer {
    async render(email: TransactionalEmail): Promise<EmailMessage> {
        const text = `Hi ${email.name}: ${email.url}`;
        return EmailMessage.create({ to: email.to, subject: email.type, html: `<p>${text}</p>`, text });
    }
}
