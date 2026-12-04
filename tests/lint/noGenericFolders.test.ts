import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "autofork/no-generic-folders";
const SOURCE = "export const x = 1;\n";

describe("no generic folders", () => {
    it.each(["src/utils/format.ts", "src/lib/auth.ts", "src/hooks/useThing.ts", "src/app/(auth)/_components/helpers/x.ts"])("rejects %s", async (filePath) => {
        await expect(violationsOf(RULE, filePath, SOURCE)).resolves.toHaveLength(1);
    });

    it.each(["src/app/_auth/authLinks.ts", "src/core/identity/domain/User.ts"])("allows %s", async (filePath) => {
        await expect(violationsOf(RULE, filePath, SOURCE)).resolves.toEqual([]);
    });

    it("leaves shadcn's folders alone", async () => {
        await expect(violationsOf(RULE, "src/shadcn/lib/utils.ts", SOURCE)).resolves.toEqual([]);
    });
});
