import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "boundaries/dependencies";

describe("onion layer boundaries", () => {
    it.each([
        ["domain → infrastructure", "src/core/identity/domain/Probe.ts", "@/core/identity/infrastructure/BetterAuthCurrentUserProvider"],
        ["domain → application", "src/core/identity/domain/Probe.ts", "@/core/identity/application/GetCurrentUser"],
        ["domain → index", "src/core/identity/domain/Probe.ts", "@/core/notifications"],
        ["application → infrastructure", "src/core/identity/application/Probe.ts", "@/core/notifications/infrastructure/ResendMailer"],
        ["application → container", "src/core/identity/application/Probe.ts", "@/core/notifications/container"],
        ["app → application", "src/app/_auth/probe.ts", "@/core/identity/application/GetCurrentUser"],
        ["app → infrastructure", "src/app/_auth/probe.ts", "@/core/identity/infrastructure/BetterAuthCurrentUserProvider"],
        ["app → container", "src/app/_auth/probe.ts", "@/core/identity/container"],
    ])("rejects %s", async (_, filePath, importPath) => {
        const violations = await violationsOf(RULE, filePath, `import * as probe from "${importPath}";\nexport { probe };\n`);

        expect(violations).toHaveLength(1);
    });

    it.each([
        ["application → domain", "src/core/identity/application/Probe.ts", "@/core/identity/domain/User"],
        ["infrastructure → application", "src/core/identity/infrastructure/Probe.ts", "@/core/identity/application/GetCurrentUser"],
        ["app → index", "src/app/_auth/probe.ts", "@/core/identity"],
        ["app → domain", "src/app/_auth/probe.ts", "@/core/identity/domain/RedirectPath"],
    ])("allows %s", async (_, filePath, importPath) => {
        const violations = await violationsOf(RULE, filePath, `import * as probe from "${importPath}";\nexport { probe };\n`);

        expect(violations).toEqual([]);
    });
});
