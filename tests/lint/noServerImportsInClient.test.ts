import { describe, expect, it } from 'vitest'
import { violationsOf } from './lintSource'

const RULE = 'autofork/no-server-imports-in-client'
const FILE = 'src/app/(auth)/_components/Probe.tsx'

function clientFile(importLine: string) {
    return `'use client'\n\n${importLine}\n\nexport const probe = 1\n`
}

describe('no server imports in client components', () => {
    it.each([
        "import { SERVER_CONFIG } from '@/config/serverConfig'",
        "import 'server-only'",
        "import { headers } from 'next/headers'",
        "import { getCurrentUser } from '@/core/identity'",
    ])('rejects %s in a "use client" file', async (importLine) => {
        await expect(violationsOf(RULE, FILE, clientFile(importLine))).resolves.toHaveLength(1)
    })

    it.each([
        "import type { User } from '@/core/identity'",
        "import { type User } from '@/core/identity'",
        "import { RedirectPath } from '@/core/identity/domain/RedirectPath'",
        "import { CLIENT_CONFIG } from '@/config/clientConfig'",
    ])('allows %s in a "use client" file', async (importLine) => {
        await expect(violationsOf(RULE, FILE, clientFile(importLine))).resolves.toEqual([])
    })

    it('allows server imports in server components', async () => {
        const source = "import { SERVER_CONFIG } from '@/config/serverConfig'\n\nexport const probe = SERVER_CONFIG\n"

        await expect(violationsOf(RULE, FILE, source)).resolves.toEqual([])
    })
})
