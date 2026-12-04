import type { User } from "./User";

export interface CurrentUserProvider {
    current(): Promise<User | null>;
}
