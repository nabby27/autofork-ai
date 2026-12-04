import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { NavUser } from "@/app/(app)/dashboard/_components/NavUser";
import type { UserPrimitives } from "@/core/identity/domain/User";
import { SidebarProvider } from "@/shadcn/components/ui/sidebar";
import { UserMother } from "../../../unit/identity/domain/UserMother";
import { FakeAuthClient } from "../../_auth/FakeAuthClient";
import { router } from "../../_next/nextNavigationDouble";

function renderNavUser(user: UserPrimitives, authClient = new FakeAuthClient()) {
    render(
        <SidebarProvider>
            <NavUser user={user} authClient={authClient} />
        </SidebarProvider>,
    );
    return { authClient, user: userEvent.setup() };
}

describe("NavUser", () => {
    it("shows the user's initials, name and email", () => {
        renderNavUser(UserMother.primitives({ name: "Ada Lovelace", email: "ada@autofork.test", image: null }));

        const menuButton = screen.getByRole("button", { name: "Open user menu" });
        expect(menuButton).toHaveTextContent("AL");
        expect(menuButton).toHaveTextContent("Ada Lovelace");
        expect(menuButton).toHaveTextContent("ada@autofork.test");
    });

    it("falls back to the email when the user has no name", () => {
        renderNavUser(UserMother.primitives({ name: "", email: "zoe@autofork.test", image: null }));

        expect(screen.getByRole("button", { name: "Open user menu" })).toHaveTextContent("Zzoe@autofork.test");
    });

    it("opens a menu with the user and a sign out option", async () => {
        const primitives = UserMother.primitives();
        const { user } = renderNavUser(primitives);

        await user.click(screen.getByRole("button", { name: "Open user menu" }));

        expect(screen.getByRole("menu")).toHaveTextContent(primitives.email);
        expect(screen.getByRole("menuitem", { name: "Sign out" })).toBeInTheDocument();
    });

    it("signs the user out and sends them to sign in", async () => {
        const { user, authClient } = renderNavUser(UserMother.primitives());

        await user.click(screen.getByRole("button", { name: "Open user menu" }));
        await user.click(screen.getByRole("menuitem", { name: "Sign out" }));

        expect(authClient.callsTo("signOut")).toHaveLength(1);
        expect(router.replace).toHaveBeenCalledWith("/sign-in");
    });
});
