import { CLIENT_CONFIG } from '@/config/clientConfig'
import { RedirectPath } from '@/core/identity/domain/RedirectPath'

export function postLoginDestination(redirectTo: string | null | undefined): string {
    return RedirectPath.fromUntrusted(redirectTo, CLIENT_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH).value
}

export function emailVerifiedDestination(redirectTo: string | null | undefined): string {
    return withRedirectTo(CLIENT_CONFIG.AUTH_PATHS.EMAIL_VERIFIED_PATH, redirectTo)
}

export function withRedirectTo(path: string, redirectTo: string | null | undefined): string {
    return RedirectPath.isSafe(redirectTo) ? `${path}?${new URLSearchParams({ redirectTo })}` : path
}
