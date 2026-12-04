import { LinkIcon } from "lucide-react";
import Link from "next/link";

type LinkNoLongerWorksProps = {
    description: string;
    action: { label: string; href: string };
};

export function LinkNoLongerWorks({ description, action }: LinkNoLongerWorksProps) {
    return (
        <div className="text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                <LinkIcon className="size-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">This link no longer works</h1>
            <p className="mt-2 text-sm text-gray-600">{description}</p>
            <Link href={action.href} className="mt-6 inline-block text-sm font-medium text-purple-600 hover:text-purple-700 hover:underline">
                {action.label}
            </Link>
        </div>
    );
}
