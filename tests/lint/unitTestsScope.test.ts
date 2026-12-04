import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "no-restricted-imports";
const UNIT_TEST = "tests/unit/identity/application/Probe.test.ts";

describe("unit tests only cover domain and application", () => {
    it.each([
        "@/core/identity",
        "@/core/identity/container",
        "@/core/identity/infrastructure/BetterAuthCurrentUserProvider",
        "@/app/_auth/authLinks",
        "@/config/serverConfig",
        "@/shadcn/components/ui/button",
    ])("rejects %s", async (importPath) => {
        await expect(violationsOf(RULE, UNIT_TEST, `import * as probe from "${importPath}";\nexport { probe };\n`)).resolves.toHaveLength(1);
    });

    it.each(["@/core/identity/domain/User", "@/core/identity/application/GetCurrentUser", "@/core/shared/domain/Email"])("allows %s", async (importPath) => {
        await expect(violationsOf(RULE, UNIT_TEST, `import * as probe from "${importPath}";\nexport { probe };\n`)).resolves.toEqual([]);
    });

    it("does not apply to integration tests", async () => {
        const source = `import * as probe from "@/core/identity/container";\nexport { probe };\n`;

        await expect(violationsOf(RULE, "tests/integration/identity/infrastructure/Probe.test.ts", source)).resolves.toEqual([]);
    });
});
