import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "autofork/no-module-mocks";
const MOCKING = `import { vi } from "vitest";\nvi.mock("@/app/_auth/authClient");\n`;

describe("no module mocks in component tests", () => {
    it("rejects vi.mock in a component test", async () => {
        await expect(violationsOf(RULE, "tests/component/(auth)/sign-in/Probe.test.tsx", MOCKING)).resolves.toHaveLength(1);
    });

    it("allows the setup that replaces next/navigation", async () => {
        await expect(violationsOf(RULE, "tests/component/_setup/componentSetup.ts", MOCKING)).resolves.toEqual([]);
    });

    it("allows fakes passed by props", async () => {
        const source = `import { FakeAuthClient } from "../../_auth/FakeAuthClient";\nexport const client = new FakeAuthClient();\n`;

        await expect(violationsOf(RULE, "tests/component/(auth)/sign-in/Probe.test.tsx", source)).resolves.toEqual([]);
    });
});
