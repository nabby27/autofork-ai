import type { User } from "@/core/identity/domain/User";
import { Avatar, AvatarFallback, AvatarImage } from "@/shadcn/components/ui/avatar";

export function UserIdentity({ user }: { user: User }) {
    return (
        <>
            <Avatar className="size-8 rounded-lg">
                {user.image && <AvatarImage src={user.image} alt="" />}
                <AvatarFallback className="rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 text-xs font-semibold text-white">
                    {user.initials()}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.displayName()}</span>
                <span className="truncate text-xs text-gray-500">{user.email.value}</span>
            </div>
        </>
    );
}
