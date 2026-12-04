const MEMBER_TYPES = ['TSPropertySignature', 'TSMethodSignature', 'TSIndexSignature', 'TSCallSignatureDeclaration', 'TSConstructSignatureDeclaration']

const noTypeSemicolons = {
    meta: {
        type: 'layout',
        fixable: 'code',
        schema: [],
        messages: {
            semicolon: 'Remove the semicolon: the project writes TypeScript without semicolons. Convention: README · Code conventions',
        },
    },
    create(context) {
        const sourceCode = context.sourceCode

        function reportTrailingSemicolon(node, isAllowed) {
            const last = sourceCode.getLastToken(node)
            if (last?.value !== ';' || isAllowed(last)) {
                return
            }
            context.report({ node: last, messageId: 'semicolon', fix: (fixer) => fixer.remove(last) })
        }

        // A semicolon between members written on the same line is a separator, not a terminator.
        function separatesMembersOnOneLine(semicolon) {
            const next = sourceCode.getTokenAfter(semicolon)
            return !!next && next.value !== '}' && next.loc.start.line === semicolon.loc.end.line
        }

        const handlers = {
            TSTypeAliasDeclaration: (node) => reportTrailingSemicolon(node, () => false),
        }
        for (const type of MEMBER_TYPES) {
            handlers[type] = (node) => reportTrailingSemicolon(node, separatesMembersOnOneLine)
        }
        return handlers
    },
}

export default noTypeSemicolons
