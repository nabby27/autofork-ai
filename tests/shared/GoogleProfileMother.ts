import { faker } from '@faker-js/faker'
import { EmailMother } from './EmailMother'
import { NameMother } from './NameMother'

export type GoogleProfile = {
    sub: string
    email: string
    email_verified: boolean
    name: string
    picture: string
}

export class GoogleProfileMother {
    static create(overrides: Partial<GoogleProfile> = {}): GoogleProfile {
        return {
            sub: faker.string.numeric(21),
            email: EmailMother.random(),
            email_verified: true,
            name: NameMother.random(),
            picture: faker.image.avatar(),
            ...overrides,
        }
    }
}
