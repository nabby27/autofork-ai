import { faker } from "@faker-js/faker";
import { User, type UserPrimitives } from "@/core/identity/domain/User";
import { EmailMother } from "../../../shared/EmailMother";
import { NameMother } from "../../../shared/NameMother";

export class UserMother {
    static primitives(overrides: Partial<UserPrimitives> = {}): UserPrimitives {
        return {
            id: faker.string.alphanumeric(32),
            name: NameMother.random(),
            email: EmailMother.random(),
            emailVerified: true,
            image: faker.image.avatar(),
            ...overrides,
        };
    }

    static create(overrides: Partial<UserPrimitives> = {}): User {
        return User.fromPrimitives(this.primitives(overrides));
    }

    static withUnverifiedEmail(): User {
        return this.create({ emailVerified: false });
    }

    static withoutName(): User {
        return this.create({ name: "" });
    }
}
