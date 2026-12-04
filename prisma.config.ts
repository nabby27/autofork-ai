import { loadEnvConfig } from '@next/env'
import { defineConfig } from 'prisma/config'

// Same env files as Next: .env.development.local by default, .env.test.local when NODE_ENV=test.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production')

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
        seed: 'tsx prisma/seed.ts',
    },
    datasource: {
        // Not env(): it throws when the variable is missing, and `prisma generate` (postinstall) must work without a database.
        url: process.env.DATABASE_URL,
    },
})
