import type { Metadata } from "next";
import { AuthHeading } from "../_components/AuthHeading";
import { LinkNoLongerWorks } from "../_components/LinkNoLongerWorks";
import { ResetPasswordForm } from "./_components/ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password" };

type ResetPasswordPageProps = { searchParams: Promise<{ token?: string; error?: string }> };

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
    const { token, error } = await searchParams;

    if (!token || error) {
        return (
            <LinkNoLongerWorks
                description="Password reset links work once and for one hour. Request a new one to choose a new password."
                action={{ label: "Request a new link", href: "/forgot-password" }}
            />
        );
    }

    return (
        <>
            <AuthHeading title="Choose a new password" description="After changing it, you will be signed out everywhere and can sign in again." />
            <ResetPasswordForm token={token} />
        </>
    );
}
