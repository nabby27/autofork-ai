import { ESLint, type Linter } from "eslint";

const eslint = new ESLint({ cwd: process.cwd() });

// The file does not need to exist: ESLint applies the real configuration for that path.
export async function violationsOf(ruleId: string, filePath: string, source: string): Promise<Linter.LintMessage[]> {
    const [result] = await eslint.lintText(source, { filePath });
    return result.messages.filter((message) => message.ruleId === ruleId);
}
