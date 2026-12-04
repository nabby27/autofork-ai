import noDirectUserInsert from './noDirectUserInsert.mjs'
import noGenericFolders from './noGenericFolders.mjs'
import noModuleMocks from './noModuleMocks.mjs'
import noServerImportsInClient from './noServerImportsInClient.mjs'
import noTypeSemicolons from './noTypeSemicolons.mjs'

const autofork = {
    meta: { name: 'autofork' },
    rules: {
        'no-direct-user-insert': noDirectUserInsert,
        'no-generic-folders': noGenericFolders,
        'no-module-mocks': noModuleMocks,
        'no-server-imports-in-client': noServerImportsInClient,
        'no-type-semicolons': noTypeSemicolons,
    },
}

export default autofork
