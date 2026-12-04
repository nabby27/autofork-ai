import path from 'node:path'

const GENERIC_FOLDERS = new Set(['lib', 'utils', 'helpers', 'hooks'])

const noGenericFolders = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: {
            genericFolder:
        'Folder "{{folder}}" says nothing about its content: move the file to a folder named after what it does (e.g. app/_auth, app/_seo, core/<context>/<layer>). Convention: README · Code conventions',
        },
    },
    create(context) {
        const relative = path.relative(context.cwd, context.filename)
        const folder = path.dirname(relative).split(path.sep).find((segment) => GENERIC_FOLDERS.has(segment))
        return {
            Program(node) {
                if (folder) {
                    context.report({ node, messageId: 'genericFolder', data: { folder } })
                }
            },
        }
    },
}

export default noGenericFolders
