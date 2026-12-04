import { describe, expect, it } from "vitest";
import { RedirectPath } from "@/core/identity/domain/RedirectPath";
import { InvalidValueError } from "@/core/shared/domain/InvalidValueError";

const FALLBACK = "/dashboard";

describe("RedirectPath", () => {
    it.each(["/dashboard/anything", "/dashboard?tab=1", "/"])("keeps the same-site path %s", (path) => {
        expect(RedirectPath.fromUntrusted(path, FALLBACK).value).toBe(path);
    });

    it.each([
        ["an absolute URL", "https://evil.example/steal"],
        ["a protocol-relative URL", "//evil.example/steal"],
        ["a backslash path", "/\\evil.example/steal"],
        ["a relative path without a leading slash", "dashboard"],
        ["an empty value", ""],
        ["a missing value", null],
    ])("falls back for %s", (_, raw) => {
        expect(RedirectPath.fromUntrusted(raw, FALLBACK).value).toBe(FALLBACK);
    });

    it("refuses an unsafe fallback", () => {
        expect(() => RedirectPath.fromUntrusted(null, "https://evil.example")).toThrow(InvalidValueError);
    });
});
