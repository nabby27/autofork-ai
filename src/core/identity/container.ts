import { GetCurrentUser } from "./application/GetCurrentUser";
import { BetterAuthCurrentUserProvider } from "./infrastructure/BetterAuthCurrentUserProvider";
import { auth } from "./infrastructure/betterAuth/auth";

// No server-only here: the seed, the Better Auth CLI and tests load the wiring outside Next. The app uses ./index.ts.

export { auth };

export function createGetCurrentUser(requestHeaders: () => Promise<Headers>): GetCurrentUser {
    return new GetCurrentUser(new BetterAuthCurrentUserProvider(auth, requestHeaders));
}
