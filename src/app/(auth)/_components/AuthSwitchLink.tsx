import Link from "next/link";
import { withRedirectTo } from "@/app/_auth/authLinks";

type AuthSwitchLinkProps = {
    question: string;
    label: string;
    href: string;
    redirectTo?: string | null;
};

export function AuthSwitchLink({ question, label, href, redirectTo }: AuthSwitchLinkProps) {
    return (
        <p className="mt-6 text-center text-sm text-gray-600">
            {question}{" "}
            <Link href={withRedirectTo(href, redirectTo)} className="font-medium text-purple-600 hover:text-purple-700 hover:underline">
                {label}
            </Link>
        </p>
    );
}
