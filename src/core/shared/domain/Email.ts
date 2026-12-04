import { InvalidValueError } from "./InvalidValueError";

export class Email {
    private static readonly PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    private constructor(readonly value: string) {}

    static create(raw: string): Email {
        const normalized = Email.normalize(raw);
        if (!Email.PATTERN.test(normalized)) {
            throw new InvalidValueError(`"${raw}" is not a valid email address`);
        }
        return new Email(normalized);
    }

    static isValid(raw: string): boolean {
        return Email.PATTERN.test(Email.normalize(raw));
    }

    private static normalize(raw: string): string {
        return raw.trim().toLowerCase();
    }

    equals(other: Email): boolean {
        return this.value === other.value;
    }

    toString(): string {
        return this.value;
    }
}
