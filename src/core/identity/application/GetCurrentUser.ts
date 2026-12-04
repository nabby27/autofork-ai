import type { CurrentUserProvider } from "../domain/CurrentUserProvider";
import type { User } from "../domain/User";

export class GetCurrentUser {
    constructor(private readonly provider: CurrentUserProvider) {}

    async run(): Promise<User | null> {
        return this.provider.current();
    }
}
