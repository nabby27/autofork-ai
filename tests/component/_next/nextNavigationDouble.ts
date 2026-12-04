import { vi } from "vitest";

export const router = {
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
};

const location = { pathname: "/", searchParams: new URLSearchParams() };

export function setCurrentUrl(pathWithQuery: string) {
    const [pathname, query = ""] = pathWithQuery.split("?");
    location.pathname = pathname;
    location.searchParams = new URLSearchParams(query);
}

export const nextNavigationDouble = {
    useRouter: () => router,
    usePathname: () => location.pathname,
    useSearchParams: () => location.searchParams,
    redirect: vi.fn(),
    notFound: vi.fn(),
};

export function resetNextNavigationDouble() {
    Object.values(router).forEach((fn) => fn.mockReset());
    setCurrentUrl("/");
}
