import { describe, expect, it } from "vitest";
import { violationsOf } from "./lintSource";

const RULE = "react/no-multi-comp";

const twoComponents = `export function Card() {
    return <Title />;
}

function Title() {
    return <h2>Title</h2>;
}
`;

const oneComponent = `export function Card() {
    return <h2>Title</h2>;
}
`;

describe("one React component per file", () => {
    it("rejects a second component in the same file", async () => {
        await expect(violationsOf(RULE, "src/app/(auth)/_components/Card.tsx", twoComponents)).resolves.toHaveLength(1);
    });

    it("allows a file with one component", async () => {
        await expect(violationsOf(RULE, "src/app/(auth)/_components/Card.tsx", oneComponent)).resolves.toEqual([]);
    });

    it("leaves shadcn's generated components alone", async () => {
        await expect(violationsOf(RULE, "src/shadcn/components/ui/card.tsx", twoComponents)).resolves.toEqual([]);
    });
});
