import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { EmailMessage } from "../domain/EmailMessage";
import type { Mailer } from "../domain/Mailer";

type ErrorLogger = Pick<Console, "error">;

export class FileSystemMailer implements Mailer {
    constructor(
        private readonly directory: string,
        private readonly logger: ErrorLogger = console,
    ) {}

    async send(message: EmailMessage): Promise<void> {
        try {
            await mkdir(this.directory, { recursive: true });
            const fileName = `${Date.now()}-${randomUUID()}.json`;
            const stored = { ...message.toPrimitives(), sentAt: new Date().toISOString() };
            await writeFile(path.join(this.directory, fileName), JSON.stringify(stored, null, 2), "utf8");
        } catch (error) {
            this.logger.error("[FileSystemMailer] Email could not be written", { to: message.to.value, error });
        }
    }
}
