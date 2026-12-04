import { loadEnvConfig } from '@next/env'
import { defineConfig, devices } from '@playwright/test'

if (process.env.NODE_ENV !== 'test') {
    throw new Error(`E2E tests must run with NODE_ENV=test (use \`npm run test:e2e\`), got "${process.env.NODE_ENV}"`)
}
const { combinedEnv } = loadEnvConfig(process.cwd(), false)

const baseURL = combinedEnv.BETTER_AUTH_URL
if (!baseURL) {
    throw new Error('BETTER_AUTH_URL is missing in .env.test.local: it is the URL the e2e server runs on.')
}
// .env.test.local uses its own port, so the e2e server never clashes with `npm run dev`.
const port = new URL(baseURL).port

export default defineConfig({
    testDir: 'tests/e2e',
    testMatch: '**/*.spec.ts',
    globalSetup: 'tests/e2e/shared/global-setup.ts',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    reporter: [['list'], ['html', { open: 'never' }]],
    timeout: 60_000,
    expect: { timeout: 15_000 },
    use: {
        baseURL,
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] }, grepInvert: /@mobile/ },
        { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
    ],
    webServer: {
        command: `npx next dev --turbopack --port ${port}`,
        url: baseURL,
        timeout: 180_000,
        reuseExistingServer: false,
        // `next dev` does not load .env.test.local by itself; variables already set win over Next's env files.
        env: {
            ...(combinedEnv as Record<string, string>),
            NEXT_DIST_DIR: '.next-e2e',
            NODE_OPTIONS: '--import ./tests/e2e/shared/fakeGoogleServer.ts',
        },
    },
})
