const SERVER_MODULES = [
    /^@\/config\/serverConfig$/,
    /^server-only$/,
    /^next\/headers$/,
    // A context's index.ts and its server-side layers; its domain/ stays allowed.
    /^@\/core\/[^/]+$/,
    /^@\/core\/[^/]+\/(application|infrastructure|container)(\/.*)?$/,
]

function isClientComponent(program) {
    return program.body.some((statement) => statement.type === 'ExpressionStatement' && statement.directive === 'use client')
}

function importsOnlyTypes(node) {
    return node.importKind === 'type' || (node.specifiers.length > 0 && node.specifiers.every((specifier) => specifier.importKind === 'type'))
}

const noServerImportsInClient = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            serverImport:
                '"{{source}}" only works on the server: a "use client" file may import core domain/ code and types only. Convention: README · Architecture',
        },
    },
    create(context) {
        let isClient = false
        return {
            Program(node) {
                isClient = isClientComponent(node)
            },
            ImportDeclaration(node) {
                const source = node.source.value
                if (isClient && !importsOnlyTypes(node) && SERVER_MODULES.some((pattern) => pattern.test(source))) {
                    context.report({ node, messageId: 'serverImport', data: { source } })
                }
            },
        }
    },
}

export default noServerImportsInClient
