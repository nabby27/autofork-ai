import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

export default function globalSetup() {
    // Apply pending migrations to the test database. No reset: every test creates its own users, and
    // postgres_test lives in tmpfs, so restarting the container gives a clean database.
    execSync("npx prisma migrate deploy", {
        stdio: "inherit",
        env: { ...process.env, NODE_ENV: "test" },
    });

    rmSync(path.resolve(process.env.MAILER_FILESYSTEM_DIR ?? ".mailbox-test"), { recursive: true, force: true });
}
