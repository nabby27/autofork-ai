/** @jsxRuntime automatic */
/** @jsxImportSource react */
import { Text } from "@react-email/components";
import { EmailLayout, paragraphStyle } from "./_components/EmailLayout";

export type VerifyEmailProps = { name: string; url: string };

export const verifyEmailSubject = "Confirm your email for AutoFork";

export default function VerifyEmail({ name, url }: VerifyEmailProps) {
    return (
        <EmailLayout
            preview="Confirm your email to finish setting up your AutoFork account"
            title="Confirm your email"
            action={{ label: "Confirm email", url }}
            footnote="This link expires in 24 hours. If you did not create an AutoFork account, you can ignore this email."
        >
            <Text style={paragraphStyle}>Hi {name},</Text>
            <Text style={paragraphStyle}>Thanks for signing up for AutoFork. Confirm that this is your email address to finish setting up your account.</Text>
        </EmailLayout>
    );
}

VerifyEmail.PreviewProps = { name: "Alex", url: "https://example.com/api/auth/verify-email?token=preview" } satisfies VerifyEmailProps;
