import { Email } from "@/core/shared/domain/Email";

export type UserPrimitives = {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
};

export class User {
    private constructor(
        readonly id: string,
        private readonly name: string,
        readonly email: Email,
        private readonly emailVerified: boolean,
        readonly image: string | null,
    ) {}

    static fromPrimitives({ id, name, email, emailVerified, image }: UserPrimitives): User {
        return new User(id, name.trim(), Email.create(email), emailVerified, image);
    }

    toPrimitives(): UserPrimitives {
        return { id: this.id, name: this.name, email: this.email.value, emailVerified: this.emailVerified, image: this.image };
    }

    displayName(): string {
        return this.name || this.email.value;
    }

    initials(): string {
        const words = this.name.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
            return this.email.value[0]!.toUpperCase();
        }
        const first = words[0]![0]!;
        const last = words.length > 1 ? words[words.length - 1]![0]! : "";
        return `${first}${last}`.toUpperCase();
    }

    isEmailVerified(): boolean {
        return this.emailVerified;
    }
}
