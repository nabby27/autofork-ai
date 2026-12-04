import type { Email } from "@/core/shared/domain/Email";

export type TransactionalEmail =
    | { type: "email-verification"; to: Email; name: string; url: string }
    | { type: "password-reset"; to: Email; name: string; url: string };
