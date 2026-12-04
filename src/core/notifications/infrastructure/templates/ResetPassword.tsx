/** @jsxRuntime automatic */
/** @jsxImportSource react */
import { Text } from "@react-email/components";
import { EmailLayout, paragraphStyle } from "./_components/EmailLayout";

export type ResetPasswordProps = { name: string; url: string };

export const resetPasswordSubject = "Reset your AutoFork password";

export default function ResetPassword({ name, url }: ResetPasswordProps) {
    return (
        <EmailLayout
            preview="Use this link to choose a new AutoFork password"
            title="Reset your password"
            action={{ label: "Choose a new password", url }}
            footnote="This link works for one hour. If you did not ask to reset your password, you can ignore this email: your password stays the same."
        >
            <Text style={paragraphStyle}>Hi {name},</Text>
            <Text style={paragraphStyle}>We received a request to reset the password of your AutoFork account. Use the button below to choose a new one.</Text>
        </EmailLayout>
    );
}

ResetPassword.PreviewProps = { name: "Alex", url: "https://example.com/reset-password?token=preview" } satisfies ResetPasswordProps;
