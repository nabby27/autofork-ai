import type { EmailMessage } from "@/core/notifications/domain/EmailMessage";
import type { Mailer } from "@/core/notifications/domain/Mailer";

export class InMemoryMailer implements Mailer {
    readonly sent: EmailMessage[] = [];

    async send(message: EmailMessage): Promise<void> {
        this.sent.push(message);
    }

    lastSentTo(email: string): EmailMessage | undefined {
        return this.sent.findLast((message) => message.to.value === email.toLowerCase());
    }
}
