import { EmailMother } from "./EmailMother";
import { NameMother } from "./NameMother";
import { PasswordMother } from "./PasswordMother";

export type Registration = { name: string; email: string; password: string };

export class RegistrationMother {
    static create(overrides: Partial<Registration> = {}): Registration {
        return {
            name: NameMother.random(),
            email: EmailMother.random(),
            password: PasswordMother.valid(),
            ...overrides,
        };
    }
}
