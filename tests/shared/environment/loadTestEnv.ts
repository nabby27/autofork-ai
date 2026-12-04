import { loadEnvConfig } from "@next/env";

if (process.env.NODE_ENV !== "test") {
    throw new Error(`Tests must run with NODE_ENV=test, got "${process.env.NODE_ENV}"`);
}
loadEnvConfig(process.cwd());
