import { auth } from "@/core/identity/container";
import type { Registration } from "../../../../shared/RegistrationMother";

export function toRequestHeaders(responseHeaders: Headers): Headers {
    const cookie = responseHeaders
        .getSetCookie()
        .map((setCookie) => setCookie.split(";")[0])
        .join("; ");
    return new Headers({ cookie });
}

export async function signUpAndGetSessionHeaders(registration: Registration): Promise<Headers> {
    const { headers } = await auth.api.signUpEmail({ body: { ...registration, callbackURL: "/verify-email" }, returnHeaders: true });
    return toRequestHeaders(headers);
}

export async function signInAndGetSessionHeaders(email: string, password: string): Promise<Headers> {
    const { headers } = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true });
    return toRequestHeaders(headers);
}
