import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type StoredEmail = { to: string; subject: string; html: string; text: string; sentAt: string };

export class Mailbox {
    constructor(private readonly directory = process.env.MAILER_FILESYSTEM_DIR ?? ".mailbox-test") {}

    async emailsTo(recipient: string): Promise<StoredEmail[]> {
        let files: string[];
        try {
            files = (await readdir(this.directory)).filter((file) => file.endsWith(".json")).sort();
        } catch {
            return [];
        }
        const emails = await Promise.all(
            files.map(async (file) => JSON.parse(await readFile(path.join(this.directory, file), "utf8")) as StoredEmail),
        );
        return emails.filter((email) => email.to.toLowerCase() === recipient.toLowerCase());
    }

    // Polls because the app sends emails in the background.
    async waitForLatest(recipient: string, { subject, timeoutMs = 10_000 }: { subject?: string; timeoutMs?: number } = {}): Promise<StoredEmail> {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            const emails = (await this.emailsTo(recipient)).filter((email) => !subject || email.subject === subject);
            if (emails.length > 0) {
                return emails[emails.length - 1];
            }
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        throw new Error(`No email${subject ? ` "${subject}"` : ""} to ${recipient} after ${timeoutMs}ms`);
    }

    static linkIn(email: StoredEmail): string {
        const match = email.text.match(/https?:\/\/[^\s\]\)]+/);
        if (!match) {
            throw new Error(`No link found in email "${email.subject}"`);
        }
        return match[0];
    }
}
