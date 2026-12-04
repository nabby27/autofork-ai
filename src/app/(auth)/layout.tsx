import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SERVER_CONFIG } from "@/config/serverConfig";
import { AuthBrandPanel } from "./_components/AuthBrandPanel";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <div className="grid min-h-svh bg-white lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <header className="flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Image src="/assets/logo/autofork-logo.svg" alt="" width={28} height={28} />
                        <span className="text-lg font-bold text-gray-900">{SERVER_CONFIG.APP.NAME}</span>
                    </Link>
                    <Link href="/" className="flex items-center gap-1 text-sm text-gray-500 transition-colors hover:text-gray-900">
                        <ArrowLeft className="size-4" />
                        Back to home
                    </Link>
                </header>
                <main className="flex flex-1 items-center justify-center py-8">
                    <div className="w-full max-w-sm">{children}</div>
                </main>
            </div>
            <AuthBrandPanel />
        </div>
    );
}
