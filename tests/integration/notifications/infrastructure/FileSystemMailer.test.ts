import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FileSystemMailer } from "@/core/notifications/infrastructure/FileSystemMailer";
import { EmailMessageMother } from "../../../unit/notifications/domain/EmailMessageMother";

describe("FileSystemMailer", () => {
    let directory: string;

    beforeEach(async () => {
        directory = await mkdtemp(path.join(tmpdir(), "autofork-mailbox-"));
    });

    afterEach(async () => {
        await rm(directory, { recursive: true, force: true });
    });

    it("writes the email as a JSON file that can be read back", async () => {
        const message = EmailMessageMother.create();
        const mailer = new FileSystemMailer(path.join(directory, "nested"));

        await mailer.send(message);

        const files = await readdir(path.join(directory, "nested"));
        expect(files).toHaveLength(1);
        const stored = JSON.parse(await readFile(path.join(directory, "nested", files[0]), "utf8"));
        expect(stored).toMatchObject(message.toPrimitives());
    });
});
