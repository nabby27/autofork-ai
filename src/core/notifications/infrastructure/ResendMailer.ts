import { Resend } from "resend";
import type { EmailMessage } from "../domain/EmailMessage";
import type { Mailer } from "../domain/Mailer";

type ErrorLogger = Pick<Console, "error">;

export class ResendMailer implements Mailer {
    private readonly resend: Resend;

    constructor(
        apiKey: string,
        private readonly from: string,
        private readonly logger: ErrorLogger = console,
    ) {
        this.resend = new Resend(apiKey);
    }

    async send(message: EmailMessage): Promise<void> {
        try {
            const { error } = await this.resend.emails.send({
                from: this.from,
                to: message.to.value,
                subject: message.subject,
                html: message.html,
                text: message.text,
            });
            if (error) {
                this.logger.error("[ResendMailer] Email was not accepted", { to: message.to.value, error });
            }
        } catch (error) {
            this.logger.error("[ResendMailer] Email could not be sent", { to: message.to.value, error });
        }
    }
}
