import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ForgotPasswordForm } from "@/app/(auth)/forgot-password/_components/ForgotPasswordForm";
import { EmailMother } from "../../../shared/EmailMother";
import { FakeAuthClient } from "../../_auth/FakeAuthClient";

async function requestReset(authClient: FakeAuthClient, email: string) {
    render(<ForgotPasswordForm authClient={authClient} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Email"), email);
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
}

describe("ForgotPasswordForm", () => {
    it("requests a reset link that leads to the reset page", async () => {
        const authClient = new FakeAuthClient();
        const email = EmailMother.random();

        await requestReset(authClient, email);

        expect(authClient.callsTo("requestPasswordReset")).toEqual([{ email, redirectTo: "/reset-password" }]);
    });

    it("confirms with a message that does not reveal whether the account exists", async () => {
        const email = EmailMother.random();

        await requestReset(new FakeAuthClient(), email);

        expect(screen.getByRole("status")).toHaveTextContent(`If an AutoFork account uses ${email}, we sent it a link`);
    });

    it("shows an error when the request fails", async () => {
        await requestReset(new FakeAuthClient().failWith("requestPasswordReset", "TOO_MANY_REQUESTS"), EmailMother.random());

        expect(screen.getByRole("alert")).toHaveTextContent("Could not send the link");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
});
