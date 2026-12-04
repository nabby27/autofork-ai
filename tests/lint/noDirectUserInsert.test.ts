import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "autofork/no-direct-user-insert";

describe("users are only created through Better Auth", () => {
    it.each(["create", "createMany", "upsert"])("rejects prisma.user.%s", async (method) => {
        const source = `declare const prisma: any;\nexport const user = prisma.user.${method}({ data: {} });\n`;

        await expect(violationsOf(RULE, "prisma/seed.ts", source)).resolves.toHaveLength(1);
    });

    it("allows other Prisma operations on users", async () => {
        const source = `declare const prisma: any;\nexport const user = prisma.user.update({ where: {}, data: {} });\n`;

        await expect(violationsOf(RULE, "prisma/seed.ts", source)).resolves.toEqual([]);
    });

    it("allows creating other models", async () => {
        const source = `declare const prisma: any;\nexport const session = prisma.session.create({ data: {} });\n`;

        await expect(violationsOf(RULE, "src/core/identity/infrastructure/Probe.ts", source)).resolves.toEqual([]);
    });
});
