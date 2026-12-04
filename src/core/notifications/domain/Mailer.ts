import type { EmailMessage } from "./EmailMessage";

// Implementations log delivery failures instead of throwing, so callers such as auth callbacks are never interrupted.
export interface Mailer {
    send(message: EmailMessage): Promise<void>;
}
