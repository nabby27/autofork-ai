import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SERVER_CONFIG } from "@/config/serverConfig";
import { getCurrentUser } from "@/core/identity";
import { LinkNoLongerWorks } from "../_components/LinkNoLongerWorks";

export const metadata: Metadata = { title: "Confirm your email" };

type VerifyEmailPageProps = { searchParams: Promise<{ error?: string }> };

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
    const { error } = await searchParams;
    if (!error) {
        redirect(SERVER_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH);
    }

    const signedIn = (await getCurrentUser()) !== null;
    return (
        <LinkNoLongerWorks
            description="Email confirmation links expire after 24 hours or once they have been used. Your email has not been confirmed."
            action={
                signedIn
                    ? { label: "Go to your dashboard", href: SERVER_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH }
                    : { label: "Sign in", href: SERVER_CONFIG.AUTH_PATHS.SIGN_IN_PATH }
            }
        />
    );
}
