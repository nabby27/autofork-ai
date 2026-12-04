import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'
import type { FullConfig } from '@playwright/test'

// `next dev` compiles each route on its first request; compiling them here keeps parallel tests from timing out on it.
const ROUTES_TO_COMPILE = ['/', '/sign-in', '/register', '/forgot-password', '/reset-password', '/verify-email', '/dashboard', '/api/auth/ok']

async function compileRoutes(baseURL: string) {
    for (const route of ROUTES_TO_COMPILE) {
        await fetch(new URL(route, baseURL), { redirect: 'manual' })
    }
}

export default async function globalSetup(config: FullConfig) {
    // Apply pending migrations to the test database. No reset: every test creates its own users, and
    // postgres_test lives in tmpfs, so restarting the container gives a clean database.
    execSync('npx prisma migrate deploy', {
        stdio: 'inherit',
        env: { ...process.env, NODE_ENV: 'test' },
    })

    rmSync(path.resolve(process.env.MAILER_FILESYSTEM_DIR ?? '.mailbox-test'), { recursive: true, force: true })

    await compileRoutes(config.projects[0].use.baseURL!)
}
