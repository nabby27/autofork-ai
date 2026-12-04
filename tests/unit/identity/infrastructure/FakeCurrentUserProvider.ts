import type { CurrentUserProvider } from "@/core/identity/domain/CurrentUserProvider";
import type { User } from "@/core/identity/domain/User";

export class FakeCurrentUserProvider implements CurrentUserProvider {
    constructor(private readonly user: User | null) {}

    static signedIn(user: User): FakeCurrentUserProvider {
        return new FakeCurrentUserProvider(user);
    }

    static anonymous(): FakeCurrentUserProvider {
        return new FakeCurrentUserProvider(null);
    }

    async current(): Promise<User | null> {
        return this.user;
    }
}
