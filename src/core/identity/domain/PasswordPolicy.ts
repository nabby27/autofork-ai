export class PasswordPolicy {
    static readonly MIN_LENGTH = 8;

    static isSatisfiedBy(password: string): boolean {
        return password.length >= PasswordPolicy.MIN_LENGTH;
    }

    static get requirement(): string {
        return `Use at least ${PasswordPolicy.MIN_LENGTH} characters.`;
    }
}
