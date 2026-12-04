import type { EmailMessage } from "./EmailMessage";
import type { TransactionalEmail } from "./TransactionalEmail";

export interface EmailRenderer {
    render(email: TransactionalEmail): Promise<EmailMessage>;
}
