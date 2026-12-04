import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ResetPasswordForm } from "@/app/(auth)/reset-password/_components/ResetPasswordForm";
import { PasswordMother } from "../../../shared/PasswordMother";
import { FakeAuthClient } from "../../_auth/FakeAuthClient";
import { router } from "../../_next/nextNavigationDouble";

function renderForm(authClient = new FakeAuthClient(), token = "valid-token") {
    render(<ResetPasswordForm token={token} authClient={authClient} />);
    return { authClient, user: userEvent.setup() };
}

async function setNewPassword(user: ReturnType<typeof userEvent.setup>, password: string, confirmPassword = password) {
    await user.type(screen.getByLabelText("New password"), password);
    await user.type(screen.getByLabelText("Confirm new password"), confirmPassword);
    await user.tab();
}

describe("ResetPasswordForm", () => {
    it("does not accept a confirmation that does not match", async () => {
        const { user } = renderForm();

        await setNewPassword(user, PasswordMother.valid(), PasswordMother.valid());

        expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Change password" })).toBeDisabled();
    });

    it("changes the password with the token and sends the user to sign in", async () => {
        const { user, authClient } = renderForm(new FakeAuthClient(), "the-token");
        const password = PasswordMother.valid();

        await setNewPassword(user, password);
        await user.click(screen.getByRole("button", { name: "Change password" }));

        expect(authClient.callsTo("resetPassword")).toEqual([{ newPassword: password, token: "the-token" }]);
        expect(router.replace).toHaveBeenCalledWith("/sign-in?passwordReset=1");
    });

    it("explains that a rejected token no longer works", async () => {
        const { user } = renderForm(new FakeAuthClient().failWith("resetPassword", "INVALID_TOKEN"));

        await setNewPassword(user, PasswordMother.valid());
        await user.click(screen.getByRole("button", { name: "Change password" }));

        expect(screen.getByRole("heading", { name: "This link no longer works" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Request a new link" })).toHaveAttribute("href", "/forgot-password");
    });
});
