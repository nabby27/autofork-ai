import { describe, expect, it } from 'vitest'
import { violationsOf } from './lintSource'

const FILE = 'src/app/_auth/probe.ts'

describe('no semicolons', () => {
    it('rejects a statement ending with a semicolon', async () => {
        await expect(violationsOf('semi', FILE, 'export const x = 1;\n')).resolves.toHaveLength(1)
    })

    it.each([
        ['a type alias', 'export type Id = string;\n'],
        ['a multi-line type member', 'export type User = {\n    id: string;\n}\n'],
        ['an interface member', 'export interface User {\n    id: string;\n}\n'],
    ])('rejects the semicolon of %s', async (_, source) => {
        await expect(violationsOf('autofork/no-type-semicolons', FILE, source)).resolves.toHaveLength(1)
    })

    it('allows semicolons that separate members on one line', async () => {
        await expect(violationsOf('autofork/no-type-semicolons', FILE, 'export type P = { a: string; b: number }\n')).resolves.toEqual([])
    })

    it('allows code without semicolons', async () => {
        const source = 'export type User = {\n    id: string\n}\nexport const x = 1\n'

        await expect(violationsOf('semi', FILE, source)).resolves.toEqual([])
        await expect(violationsOf('autofork/no-type-semicolons', FILE, source)).resolves.toEqual([])
    })

    it("leaves shadcn's generated components alone", async () => {
        await expect(violationsOf('semi', 'src/shadcn/components/ui/probe.ts', 'export const x = 1;\n')).resolves.toEqual([])
    })
})
