import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "no-restricted-syntax";

describe("no hardcoded hosts", () => {
    it.each([
        ["a string", `export const url = "http://local${"host"}:3000/dashboard";\n`],
        ["a template", "export const url = `http://127.0.0.1:${port}`;\nconst port = 1;\n"],
        ["any host on all interfaces", `export const host = "0.0.0.0";\n`],
    ])("rejects a host in %s", async (_, source) => {
        await expect(violationsOf(RULE, "src/app/_auth/probe.ts", source)).resolves.toHaveLength(1);
    });

    it("rejects hosts in tooling configs too", async () => {
        await expect(violationsOf(RULE, "playwright.config.ts", `export const url = "http://local${"host"}:3100";\n`)).resolves.toHaveLength(1);
    });

    it("allows URLs read from the environment", async () => {
        const source = "export const url = `${process.env.BETTER_AUTH_URL}/dashboard`;\n";

        await expect(violationsOf(RULE, "src/app/_auth/probe.ts", source)).resolves.toEqual([]);
    });
});
