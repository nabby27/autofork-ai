import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";

export class RedirectPath {
    private constructor(readonly value: string) {}

    // Absolute URLs, protocol-relative URLs (`//host`) and backslashes (browsers may read `\` as `/`) could lead off-site.
    static isSafe(raw: string | null | undefined): raw is string {
        return !!raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\");
    }

    static fromUntrusted(raw: string | null | undefined, fallback: string): RedirectPath {
        if (!RedirectPath.isSafe(fallback)) {
            throw new InvalidValueError(`The fallback redirect "${fallback}" is not a same-site path`);
        }
        return new RedirectPath(RedirectPath.isSafe(raw) ? raw : fallback);
    }

    toString(): string {
        return this.value;
    }
}
