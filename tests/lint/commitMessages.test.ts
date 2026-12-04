import lint from '@commitlint/lint'
import load from '@commitlint/load'
import { describe, expect, it } from 'vitest'

async function check(message: string) {
    const { rules, parserPreset } = await load({}, { cwd: process.cwd() })
    return lint(message, rules, parserPreset ? { parserOpts: parserPreset.parserOpts as never } : {})
}

describe('Conventional Commits', () => {
    it('rejects a message without a type', async () => {
        await expect(check('add sign in')).resolves.toMatchObject({ valid: false })
    })

    it('accepts a Conventional Commit with a co-author trailer', async () => {
        const message = 'feat(auth): add sign in\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'

        await expect(check(message)).resolves.toMatchObject({ valid: true })
    })
})
