import { SERVER_CONFIG } from "@/config/serverConfig";
import type { EmailRenderer } from "./domain/EmailRenderer";
import type { Mailer } from "./domain/Mailer";
import { FileSystemMailer } from "./infrastructure/FileSystemMailer";
import { ReactEmailRenderer } from "./infrastructure/ReactEmailRenderer";
import { ResendMailer } from "./infrastructure/ResendMailer";

// No server-only here: the seed, the Better Auth CLI and tests load the wiring outside Next. The app uses ./index.ts.

function createMailer(): Mailer {
    const { MAILER_DRIVER, FILESYSTEM_DIR, RESEND_API_KEY, FROM } = SERVER_CONFIG.EMAIL;
    if (MAILER_DRIVER === "filesystem") {
        return new FileSystemMailer(FILESYSTEM_DIR);
    }
    return new ResendMailer(RESEND_API_KEY, FROM);
}

export const mailer: Mailer = createMailer();
export const emailRenderer: EmailRenderer = new ReactEmailRenderer();
