import { describe, expect, it } from 'vitest'
import { violationsOf } from './lintSource'

const FILE = 'src/app/_auth/Probe.tsx'

describe('four-space indentation', () => {
    it('rejects two-space indentation in code', async () => {
        await expect(violationsOf('indent', FILE, 'export function f() {\n  return 1\n}\n')).resolves.toHaveLength(1)
    })

    it('rejects two-space indentation in JSX', async () => {
        const source = 'export function Probe() {\n    return (\n        <div>\n          <p />\n        </div>\n    )\n}\n'

        await expect(violationsOf('react/jsx-indent', FILE, source)).resolves.toHaveLength(1)
    })

    it('allows four-space indentation, TypeScript types included', async () => {
        const source = [
            'type Props<T> = {',
            '    items: T[]',
            '    render: (item: T) => string',
            '}',
            '',
            'export function Probe<T>({ items, render }: Props<T>) {',
            '    return (',
            '        <ul>',
            '            {items.map((item) => (',
            '                <li key={render(item)}>{render(item)}</li>',
            '            ))}',
            '        </ul>',
            '    )',
            '}',
            '',
        ].join('\n')

        for (const rule of ['indent', 'react/jsx-indent', 'react/jsx-indent-props']) {
            await expect(violationsOf(rule, FILE, source)).resolves.toEqual([])
        }
    })
})
