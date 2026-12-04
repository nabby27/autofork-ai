import type { Metadata } from "next";
import { cookies } from "next/headers";
import { requireCurrentUser } from "@/core/identity";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/shadcn/components/ui/sidebar";
import { AppSidebar } from "./_components/AppSidebar";

export const metadata: Metadata = { title: "Dashboard" };

// The cookie the shadcn sidebar writes, so the open/collapsed state survives reloads.
const SIDEBAR_COOKIE_NAME = "sidebar_state";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const user = await requireCurrentUser();
    const defaultOpen = (await cookies()).get(SIDEBAR_COOKIE_NAME)?.value !== "false";

    return (
        <SidebarProvider defaultOpen={defaultOpen}>
            <AppSidebar user={user.toPrimitives()} />
            <SidebarInset>
                <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
                    <SidebarTrigger aria-label="Toggle sidebar" />
                </header>
                <div className="flex-1 p-6">{children}</div>
            </SidebarInset>
        </SidebarProvider>
    );
}
