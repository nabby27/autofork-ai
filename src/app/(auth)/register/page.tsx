import type { Metadata } from "next";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { redirectIfSignedIn } from "@/core/identity";
import { AuthHeading } from "../_components/AuthHeading";
import { AuthSwitchLink } from "../_components/AuthSwitchLink";
import { GoogleButton } from "../_components/GoogleButton";
import { OrDivider } from "../_components/OrDivider";
import { GoogleErrorNotice } from "../_components/GoogleErrorNotice";
import { RegisterForm } from "./_components/RegisterForm";

export const metadata: Metadata = { title: "Create your account" };

type RegisterPageProps = { searchParams: Promise<{ redirectTo?: string; error?: string }> };

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
    await redirectIfSignedIn();
    const { redirectTo = null, error } = await searchParams;

    return (
        <>
            <AuthHeading title="Create your account" description="Start turning your recordings into content in minutes." />
            {error && <GoogleErrorNotice />}
            <GoogleButton returnPath={CLIENT_CONFIG.AUTH_PATHS.REGISTER_PATH} redirectTo={redirectTo} />
            <OrDivider />
            <RegisterForm redirectTo={redirectTo} />
            <AuthSwitchLink question="Already have an account?" label="Sign in" href={CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH} redirectTo={redirectTo} />
        </>
    );
}
