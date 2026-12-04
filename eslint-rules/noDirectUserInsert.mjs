const WRITE_METHODS = new Set(['create', 'createMany', 'createManyAndReturn', 'upsert'])

const noDirectUserInsert = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            directUserInsert:
        'Create users through Better Auth (auth.api.signUpEmail), never with Prisma: the password must be hashed into the account table. Convention: README · Database',
        },
    },
    create(context) {
        return {
            CallExpression(node) {
                const { callee } = node
                if (
                    callee.type === 'MemberExpression' &&
          callee.property.type === 'Identifier' &&
          WRITE_METHODS.has(callee.property.name) &&
          callee.object.type === 'MemberExpression' &&
          callee.object.property.type === 'Identifier' &&
          callee.object.property.name === 'user'
                ) {
                    context.report({ node, messageId: 'directUserInsert' })
                }
            },
        }
    },
}

export default noDirectUserInsert
