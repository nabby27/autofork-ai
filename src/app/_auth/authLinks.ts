import { CLIENT_CONFIG } from "@/config/clientConfig";
import { RedirectPath } from "@/core/identity/domain/RedirectPath";

export function postLoginDestination(redirectTo: string | null | undefined): string {
    return RedirectPath.fromUntrusted(redirectTo, CLIENT_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH).value;
}

export function withRedirectTo(path: string, redirectTo: string | null | undefined): string {
    return RedirectPath.isSafe(redirectTo) ? `${path}?${new URLSearchParams({ redirectTo })}` : path;
}
