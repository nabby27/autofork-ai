import { expect, it } from "vitest";
import { violationsOf } from "./lintSource";

it("lints a virtual file with the repository configuration", async () => {
    await expect(violationsOf("no-var", "src/app/_seo/probe.ts", "export const x = 1;\n")).resolves.toEqual([]);
});
