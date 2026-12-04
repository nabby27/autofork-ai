import type { EmailRenderer } from "@/core/notifications/domain/EmailRenderer";
import type { Mailer } from "@/core/notifications/domain/Mailer";
import { User, type UserPrimitives } from "../domain/User";

export type SendEmailVerificationRequest = {
    user: UserPrimitives;
    url: string;
};

export class SendEmailVerification {
    constructor(
        private readonly renderer: EmailRenderer,
        private readonly mailer: Mailer,
    ) {}

    async run({ user: userPrimitives, url }: SendEmailVerificationRequest): Promise<void> {
        const user = User.fromPrimitives(userPrimitives);
        const message = await this.renderer.render({ type: "email-verification", to: user.email, name: user.displayName(), url });
        await this.mailer.send(message);
    }
}
