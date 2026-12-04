import type { Metadata } from "next";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { AuthHeading } from "../_components/AuthHeading";
import { AuthSwitchLink } from "../_components/AuthSwitchLink";
import { ForgotPasswordForm } from "./_components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
    return (
        <>
            <AuthHeading title="Forgot your password?" description="Enter your email and we will send you a link to choose a new one." />
            <ForgotPasswordForm />
            <AuthSwitchLink question="Remembered it?" label="Back to sign in" href={CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH} />
        </>
    );
}
