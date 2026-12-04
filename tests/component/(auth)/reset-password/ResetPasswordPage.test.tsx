import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResetPasswordPage from "@/app/(auth)/reset-password/page";

async function renderPage(searchParams: { token?: string; error?: string }) {
    render(await ResetPasswordPage({ searchParams: Promise.resolve(searchParams) }));
}

describe("Reset password page", () => {
    it.each([
        ["without a token", {}],
        ["with an error from the link", { error: "INVALID_TOKEN" }],
    ])("explains that the link no longer works %s", async (_, searchParams) => {
        await renderPage(searchParams);

        expect(screen.getByRole("heading", { name: "This link no longer works" })).toBeInTheDocument();
        expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
    });

    it("shows the new password form for a link with a token", async () => {
        await renderPage({ token: "a-token" });

        expect(screen.getByLabelText("New password")).toBeInTheDocument();
    });
});
