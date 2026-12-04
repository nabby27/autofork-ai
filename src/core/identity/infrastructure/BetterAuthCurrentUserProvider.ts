import type { CurrentUserProvider } from "../domain/CurrentUserProvider";
import { User } from "../domain/User";
import type { auth as betterAuth } from "./betterAuth/auth";

type Auth = Pick<typeof betterAuth, "api">;

export class BetterAuthCurrentUserProvider implements CurrentUserProvider {
    constructor(
        private readonly auth: Auth,
        private readonly requestHeaders: () => Promise<Headers>,
    ) {}

    async current(): Promise<User | null> {
        const session = await this.auth.api.getSession({ headers: await this.requestHeaders() });
        if (!session) {
            return null;
        }
        const { id, name, email, emailVerified, image } = session.user;
        return User.fromPrimitives({ id, name, email, emailVerified, image: image ?? null });
    }
}
