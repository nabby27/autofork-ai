import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "no-restricted-imports";
const DOMAIN_FILE = "src/core/identity/domain/Probe.ts";

describe("isomorphic domain", () => {
    it.each(["node:fs", "path", "server-only", "better-auth", "@prisma/client", "react", "next/headers", "resend"])("rejects %s", async (importPath) => {
        const violations = await violationsOf(RULE, DOMAIN_FILE, `import * as probe from "${importPath}";\nexport { probe };\n`);

        expect(violations).toHaveLength(1);
    });

    it("allows other domain objects", async () => {
        const violations = await violationsOf(RULE, DOMAIN_FILE, `import { Email } from "@/core/shared/domain/Email";\nexport { Email };\n`);

        expect(violations).toEqual([]);
    });

    it("does not apply outside the domain", async () => {
        const violations = await violationsOf(RULE, "src/core/identity/infrastructure/Probe.ts", `import * as probe from "better-auth";\nexport { probe };\n`);

        expect(violations).toEqual([]);
    });
});
