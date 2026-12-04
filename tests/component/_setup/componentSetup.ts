import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { nextNavigationDouble, resetNextNavigationDouble } from "../_next/nextNavigationDouble";

// Next's router hooks only work inside the Next runtime: components get a recording double instead.
vi.mock("next/navigation", () => nextNavigationDouble);

// Browser APIs that jsdom does not implement and Radix / the shadcn sidebar rely on.
window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
})) as typeof window.matchMedia;
globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};

afterEach(() => {
    cleanup();
    resetNextNavigationDouble();
});
