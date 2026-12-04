import type { Metadata } from "next";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { redirectIfSignedIn } from "@/core/identity";
import { CheckCircle2 } from "lucide-react";
import { AuthHeading } from "../_components/AuthHeading";
import { AuthSwitchLink } from "../_components/AuthSwitchLink";
import { GoogleButton } from "../_components/GoogleButton";
import { GoogleErrorNotice } from "../_components/GoogleErrorNotice";
import { OrDivider } from "../_components/OrDivider";
import { SignInForm } from "./_components/SignInForm";

export const metadata: Metadata = { title: "Sign in" };

type SignInPageProps = { searchParams: Promise<{ redirectTo?: string; error?: string; passwordReset?: string }> };

export default async function SignInPage({ searchParams }: SignInPageProps) {
    await redirectIfSignedIn();
    const { redirectTo = null, error, passwordReset } = await searchParams;

    return (
        <>
            <AuthHeading title="Welcome back" description="Sign in to your AutoFork account." />
            {passwordReset && (
                <p role="status" className="mb-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                    <CheckCircle2 className="size-4 shrink-0" />
                    Password changed. Sign in with your new password.
                </p>
            )}
            {error && <GoogleErrorNotice />}
            <GoogleButton returnPath={CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH} redirectTo={redirectTo} />
            <OrDivider />
            <SignInForm redirectTo={redirectTo} />
            <AuthSwitchLink question="New to AutoFork?" label="Create an account" href={CLIENT_CONFIG.AUTH_PATHS.REGISTER_PATH} redirectTo={redirectTo} />
        </>
    );
}
