const MOCK_METHODS = new Set(['mock', 'doMock'])

const noModuleMocks = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: {
            moduleMock:
        "Do not mock modules in component tests: pass a fake through the component's props (e.g. FakeAuthClient). Convention: README · Tests",
        },
    },
    create(context) {
        return {
            CallExpression(node) {
                const { callee } = node
                if (
                    callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          (callee.object.name === 'vi' || callee.object.name === 'jest') &&
          callee.property.type === 'Identifier' &&
          MOCK_METHODS.has(callee.property.name)
                ) {
                    context.report({ node, messageId: 'moduleMock' })
                }
            },
        }
    },
}

export default noModuleMocks
