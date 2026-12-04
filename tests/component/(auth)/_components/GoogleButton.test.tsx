import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { GoogleButton } from "@/app/(auth)/_components/GoogleButton";
import { FakeAuthClient } from "../../_auth/FakeAuthClient";

describe("GoogleButton", () => {
    it("starts Google sign-in, coming back to the auth page if it does not complete", async () => {
        const authClient = new FakeAuthClient();
        render(<GoogleButton returnPath="/sign-in" redirectTo="/dashboard/anything" authClient={authClient} />);

        await userEvent.setup().click(screen.getByRole("button", { name: "Continue with Google" }));

        expect(authClient.callsTo("signIn.social")).toEqual([
            { provider: "google", callbackURL: "/dashboard/anything", errorCallbackURL: "/sign-in?redirectTo=%2Fdashboard%2Fanything" },
        ]);
    });

    it("never hands an unsafe destination to Google", async () => {
        const authClient = new FakeAuthClient();
        render(<GoogleButton returnPath="/register" redirectTo="//evil.example" authClient={authClient} />);

        await userEvent.setup().click(screen.getByRole("button", { name: "Continue with Google" }));

        expect(authClient.callsTo("signIn.social")).toEqual([{ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/register" }]);
    });
});
