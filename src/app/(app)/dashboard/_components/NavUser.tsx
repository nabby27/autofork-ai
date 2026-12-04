"use client";

import { ChevronsUpDown, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient as defaultAuthClient, type AuthClient } from "@/app/_auth/authClient";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { User, type UserPrimitives } from "@/core/identity/domain/User";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shadcn/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/shadcn/components/ui/sidebar";
import { UserIdentity } from "./UserIdentity";

type NavUserProps = {
    // Primitives because server components cannot pass class instances to client components.
    user: UserPrimitives;
    authClient?: AuthClient;
};

export function NavUser({ user: userPrimitives, authClient = defaultAuthClient }: NavUserProps) {
    const router = useRouter();
    const { isMobile } = useSidebar();
    const user = User.fromPrimitives(userPrimitives);

    async function signOut() {
        await authClient.signOut();
        router.replace(CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH);
        router.refresh();
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            aria-label="Open user menu"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <UserIdentity user={user} />
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5">
                                <UserIdentity user={user} />
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={signOut}>
                            <LogOut />
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
