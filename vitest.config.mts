import path from "node:path";
import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

export default defineConfig({
    // tsconfig keeps `jsx: preserve` for Next; tests compile JSX (email templates) with the automatic runtime.
    oxc: {
        jsx: { runtime: "automatic", importSource: "react" },
    },
    resolve: {
        alias: {
            "@": path.join(root, "src"),
            // `server-only` throws outside Next's server bundle; tests run core code directly.
            "server-only": path.join(root, "tests/shared/environment/serverOnlyStub.ts"),
        },
    },
    test: {
        setupFiles: ["tests/shared/environment/loadTestEnv.ts"],
        projects: [
            {
                extends: true,
                test: {
                    name: "lint",
                    include: ["tests/lint/**/*.test.ts"],
                    testTimeout: 30_000,
                },
            },
            {
                extends: true,
                test: {
                    name: "unit",
                    include: ["tests/unit/**/*.test.ts"],
                },
            },
            {
                extends: true,
                test: {
                    name: "component",
                    include: ["tests/component/**/*.test.tsx"],
                    environment: "jsdom",
                    setupFiles: ["tests/component/_setup/componentSetup.ts"],
                },
            },
            {
                extends: true,
                test: {
                    name: "integration",
                    include: ["tests/integration/**/*.test.ts"],
                    // Integration tests share one database: run files one after another.
                    fileParallelism: false,
                    testTimeout: 30_000,
                    hookTimeout: 30_000,
                },
            },
        ],
    },
});
