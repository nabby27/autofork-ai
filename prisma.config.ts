import { loadEnvConfig } from "@next/env";
import { defineConfig, env } from "prisma/config";

// Same env files as Next: .env.development.local by default, .env.test.local when NODE_ENV=test.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
        seed: "tsx prisma/seed.ts",
    },
    datasource: {
        url: env("DATABASE_URL"),
    },
});
