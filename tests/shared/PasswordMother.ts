import { faker } from "@faker-js/faker";
import { PasswordPolicy } from "@/core/identity/domain/PasswordPolicy";

export class PasswordMother {
    static valid(): string {
        return faker.internet.password({ length: faker.number.int({ min: PasswordPolicy.MIN_LENGTH, max: 24 }) });
    }

    static tooShort(): string {
        return faker.internet.password({ length: faker.number.int({ min: 1, max: PasswordPolicy.MIN_LENGTH - 1 }) });
    }
}
