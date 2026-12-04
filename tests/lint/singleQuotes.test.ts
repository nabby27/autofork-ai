import { describe, expect, it } from 'vitest'
import { violationsOf } from './lintSource'

const RULE = 'quotes'
const FILE = 'src/app/_auth/probe.ts'

describe('single quotes', () => {
    it('rejects double-quoted strings', async () => {
        await expect(violationsOf(RULE, FILE, 'export const x = "a"\n')).resolves.toHaveLength(1)
    })

    it('allows single-quoted strings, and double quotes to avoid escaping', async () => {
        await expect(violationsOf(RULE, FILE, "export const x = 'a'\nexport const y = \"it's\"\n")).resolves.toEqual([])
    })

    it('does not apply to JSX attributes', async () => {
        await expect(violationsOf(RULE, 'src/app/_auth/Probe.tsx', 'export function Probe() {\n    return <p className="x" />\n}\n')).resolves.toEqual([])
    })

    it("leaves shadcn's generated components alone", async () => {
        await expect(violationsOf(RULE, 'src/shadcn/components/ui/probe.ts', 'export const x = "a"\n')).resolves.toEqual([])
    })
})
