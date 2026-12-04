import "server-only";

export { emailRenderer, mailer } from "./container";
export type { EmailMessage, EmailMessagePrimitives } from "./domain/EmailMessage";
export type { EmailRenderer } from "./domain/EmailRenderer";
export type { Mailer } from "./domain/Mailer";
export type { TransactionalEmail } from "./domain/TransactionalEmail";
