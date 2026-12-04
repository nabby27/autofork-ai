"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AuthErrorAlert } from "./AuthErrorAlert";

export function GoogleErrorNotice() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    function dismiss() {
        const params = new URLSearchParams(searchParams);
        params.delete("error");
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname);
    }

    return (
        <AuthErrorAlert title="Google sign-in did not complete" onDismiss={dismiss}>
            <p>The sign-in with Google was cancelled or failed. Please try again or use your email.</p>
        </AuthErrorAlert>
    );
}
