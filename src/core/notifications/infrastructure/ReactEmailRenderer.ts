import { render } from "@react-email/components";
import { createElement, type ReactElement } from "react";
import { EmailMessage } from "../domain/EmailMessage";
import type { EmailRenderer } from "../domain/EmailRenderer";
import type { TransactionalEmail } from "../domain/TransactionalEmail";
import ResetPassword, { resetPasswordSubject } from "./templates/ResetPassword";
import VerifyEmail, { verifyEmailSubject } from "./templates/VerifyEmail";

export class ReactEmailRenderer implements EmailRenderer {
    async render(email: TransactionalEmail): Promise<EmailMessage> {
        const { subject, element } = this.template(email);
        const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
        return EmailMessage.create({ to: email.to, subject, html, text });
    }

    private template(email: TransactionalEmail): { subject: string; element: ReactElement } {
        const props = { name: email.name, url: email.url };
        switch (email.type) {
            case "email-verification":
                return { subject: verifyEmailSubject, element: createElement(VerifyEmail, props) };
            case "password-reset":
                return { subject: resetPasswordSubject, element: createElement(ResetPassword, props) };
        }
    }
}
