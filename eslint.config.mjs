import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'
import boundaries from 'eslint-plugin-boundaries'
import autofork from './eslint-rules/index.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
    baseDirectory: __dirname,
})

const architectureConfig = {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/core/shared/infrastructure/prisma/generated/**'],
    plugins: { boundaries },
    settings: {
        'import/resolver': {
            typescript: { alwaysTryTypes: true },
        },
        'boundaries/elements': [
            { type: 'core-domain', pattern: 'src/core/*/domain', partialMatch: false, capture: ['context'] },
            { type: 'core-application', pattern: 'src/core/*/application', partialMatch: false, capture: ['context'] },
            { type: 'core-infrastructure', pattern: 'src/core/*/infrastructure', partialMatch: false, capture: ['context'] },
            { type: 'app', pattern: 'src/app', partialMatch: false },
        ],
        'boundaries/files': [
            { pattern: 'src/core/*/index.ts', category: 'core-index' },
            { pattern: 'src/core/*/container.ts', category: 'core-container' },
        ],
    },
    rules: {
        'boundaries/dependencies': [2, {
            default: 'allow',
            policies: [
                {
                    from: { element: { type: 'core-domain' } },
                    disallow: { to: { element: { types: ['core-application', 'core-infrastructure', 'app'] } } },
                    message: 'domain must not depend on {{ to.element.types.[0] }}',
                },
                {
                    from: { element: { types: ['core-domain', 'core-application'] } },
                    disallow: { to: { file: { categories: 'core-index' } } },
                    message: "domain and application must not import a context's index.ts",
                },
                {
                    from: { element: { type: 'core-application' } },
                    disallow: { to: { element: { types: ['core-infrastructure', 'app'] } } },
                    message: 'application may only depend on domain, not on {{ to.element.types.[0] }}',
                },
                {
                    from: { element: { type: 'app' } },
                    disallow: { to: { element: { types: ['core-application', 'core-infrastructure'] } } },
                    message: 'app/ must import core contexts through their index.ts or domain/, not {{ to.element.types.[0] }}',
                },
                {
                    from: { element: { type: 'app' } },
                    disallow: { to: { file: { categories: 'core-container' } } },
                    message: 'app/ must import core contexts through their index.ts (server-only guard), not container.ts',
                },
                {
                    from: { element: { types: ['core-domain', 'core-application'] } },
                    disallow: { to: { file: { categories: 'core-container' } } },
                    message: "domain and application must not import a context's container.ts",
                },
            ],
        }],
    },
}

const isomorphicDomainConfig = {
    files: ['src/core/*/domain/**/*.{ts,tsx}'],
    rules: {
        'no-restricted-imports': ['error', {
            patterns: [
                { group: ['node:*', 'fs', 'fs/*', 'path', 'crypto', 'os', 'child_process', 'http', 'https', 'net', 'stream', 'url', 'util'], message: 'domain must not depend on Node built-ins (it also runs in the browser).' },
                { group: ['next', 'next/*', 'react', 'react-dom', 'server-only', 'better-auth', 'better-auth/*', '@prisma/*', 'pg', 'resend', '@react-email/*'], message: 'domain must not depend on frameworks or server libraries.' },
            ],
        }],
    },
}

// Convention: one React component per file (README · Code conventions).
// src/shadcn is excluded: the shadcn CLI generates and owns those files.
const oneComponentPerFileConfig = {
    files: ['src/**/*.tsx', 'tests/**/*.tsx'],
    ignores: ['src/shadcn/**'],
    rules: {
        'react/no-multi-comp': ['error', { ignoreStateless: false }],
    },
}

const HARDCODED_HOST = '/local[h]ost|127\\.0\\.0\\.1|0\\.0\\.0\\.0/'
const HARDCODED_HOST_MESSAGE =
  'Do not hardcode hosts: read the URL from environment config (BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL…). Convention: README · Code conventions'

const noHardcodedHostsConfig = {
    files: ['**/*.{ts,tsx,mts,mjs,js}'],
    // Rule tests hold violations on purpose.
    ignores: ['tests/lint/**'],
    rules: {
        'no-restricted-syntax': [
            'error',
            { selector: `Literal[value=${HARDCODED_HOST}]`, message: HARDCODED_HOST_MESSAGE },
            { selector: `TemplateElement[value.raw=${HARDCODED_HOST}]`, message: HARDCODED_HOST_MESSAGE },
        ],
    },
}

const noGenericFoldersConfig = {
    files: ['src/**/*.{ts,tsx}'],
    // shadcn's folders are fixed by the aliases in components.json.
    ignores: ['src/shadcn/**'],
    rules: {
        'autofork/no-generic-folders': 'error',
    },
}

const unitTestsScopeConfig = {
    files: ['tests/unit/**/*.ts'],
    rules: {
        'no-restricted-imports': ['error', {
            patterns: [
                {
                    regex: '^@/core/[^/]+(/(infrastructure|container)(/.*)?)?$',
                    message: 'Unit tests cover domain objects and use cases only: test adapters and wiring in tests/integration. Convention: README · Tests',
                },
                {
                    regex: '^@/(app|config|shadcn)(/.*)?$',
                    message: 'Unit tests cover domain objects and use cases only: test UI in tests/component. Convention: README · Tests',
                },
            ],
        }],
    },
}

const noModuleMocksConfig = {
    files: ['tests/component/**/*.{ts,tsx}'],
    // The setup replaces next/navigation, whose hooks only work inside the Next runtime (README · Tests).
    ignores: ['tests/component/_setup/**'],
    rules: {
        'autofork/no-module-mocks': 'error',
    },
}

const noDirectUserInsertConfig = {
    files: ['**/*.{ts,tsx,mts}'],
    ignores: ['tests/lint/**'],
    rules: {
        'autofork/no-direct-user-insert': 'error',
    },
}

const CODE_STYLE_FILES = ['**/*.{ts,tsx,mts,mjs,js}']
// shadcn's components are generated by its CLI and keep its style.
const CODE_STYLE_IGNORES = ['src/shadcn/**']

const noSemicolonsConfig = {
    files: CODE_STYLE_FILES,
    ignores: CODE_STYLE_IGNORES,
    rules: {
        semi: ['error', 'never'],
        'autofork/no-type-semicolons': 'error',
    },
}

const singleQuotesConfig = {
    files: CODE_STYLE_FILES,
    ignores: CODE_STYLE_IGNORES,
    rules: {
        quotes: ['error', 'single', { avoidEscape: true }],
    },
}

const fourSpacesIndentConfig = {
    files: CODE_STYLE_FILES,
    ignores: CODE_STYLE_IGNORES,
    rules: {
        indent: ['error', 4, { SwitchCase: 1 }],
        'react/jsx-indent': ['error', 4],
        'react/jsx-indent-props': ['error', 4],
    },
}

const noServerImportsInClientConfig = {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
        'autofork/no-server-imports-in-client': 'error',
    },
}

// Playwright fixtures receive a `use` callback that rules-of-hooks mistakes for React's `use` hook.
const playwrightFixturesConfig = {
    files: ['tests/e2e/**/*.ts'],
    rules: {
        'react-hooks/rules-of-hooks': 'off',
    },
}

const eslintConfig = [
    {
        ignores: [
            '.next/**',
            '.next-*/**',
            'playwright-report/**',
            'test-results/**',
            'src/core/shared/infrastructure/prisma/generated/**',
        ],
    },
    { plugins: { autofork } },
    ...compat.extends('next/core-web-vitals', 'next/typescript'),
    architectureConfig,
    isomorphicDomainConfig,
    playwrightFixturesConfig,
    oneComponentPerFileConfig,
    noHardcodedHostsConfig,
    noGenericFoldersConfig,
    unitTestsScopeConfig,
    noModuleMocksConfig,
    noDirectUserInsertConfig,
    noSemicolonsConfig,
    singleQuotesConfig,
    fourSpacesIndentConfig,
    noServerImportsInClientConfig,
]

export default eslintConfig
