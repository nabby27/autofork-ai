import { faker } from "@faker-js/faker";

export class EmailMother {
    static random(): string {
        // A unique local part avoids collisions between tests sharing a database.
        const localPart = `${faker.internet.username()}.${faker.string.alphanumeric(8)}`
            .replace(/[^a-zA-Z0-9.]/g, "")
            .toLowerCase();
        return `${localPart}@autofork.test`;
    }

    static invalid(): string {
        return faker.helpers.arrayElement(["not-an-email", "missing-at.autofork.test", "user@", "@autofork.test"]);
    }
}
