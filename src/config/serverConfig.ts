import { GLOBAL_CONFIG } from "./globalConfig";

export const SERVER_CONFIG = {
    APP: {
        ...GLOBAL_CONFIG.APP,
    },
    AUTH_PATHS: {
        ...GLOBAL_CONFIG.AUTH,
    },
    GSHEET: {
        CLIENT_EMAIL: process.env.GSHEET_CLIENT_EMAIL!,
        PRIVATE_KEY: process.env.GSHEET_PRIVATE_KEY!.replace(/\\n/g, "\n"),
        PROJECT_ID: process.env.GSHEET_PROJECT_ID!,
        SPREADSHEET_ID: process.env.GSHEET_SPREADSHEET_ID!,
    },
    DATABASE: {
        URL: process.env.DATABASE_URL!,
    },
    AUTH: {
        GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "",
        GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
    EMAIL: {
        MAILER_DRIVER: (process.env.MAILER_DRIVER ?? "resend") as "resend" | "filesystem",
        FILESYSTEM_DIR: process.env.MAILER_FILESYSTEM_DIR ?? ".mailbox",
        RESEND_API_KEY: process.env.RESEND_API_KEY!,
        FROM: process.env.EMAIL_FROM!,
    },
    SLACK: {
        BOT_OAUTH_TOKEN: process.env.SLACK_BOT_OAUTH_TOKEN!,
        NEW_LEAD_CHANNEL: process.env.SLACK_NOTIFY_NEW_LEAD_CHANNEL!,
    }
}