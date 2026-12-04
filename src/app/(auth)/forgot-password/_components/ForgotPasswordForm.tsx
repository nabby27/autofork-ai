"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authClient as defaultAuthClient, type AuthClient } from "@/app/_auth/authClient";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/components/ui/form";
import { Input } from "@/shadcn/components/ui/input";
import { AuthErrorAlert } from "../../_components/AuthErrorAlert";
import { emailField } from "../../_components/authFields";
import { BusyButton } from "../../_components/BusyButton";

const forgotPasswordSchema = z.object({ email: emailField });
type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm({ authClient = defaultAuthClient }: { authClient?: AuthClient }) {
    const [sentTo, setSentTo] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const form = useForm<ForgotPasswordValues>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onTouched",
        defaultValues: { email: "" },
    });
    const { isSubmitting, isValid } = form.formState;

    async function onSubmit({ email }: ForgotPasswordValues) {
        setFailed(false);
        const { error } = await authClient.requestPasswordReset({ email, redirectTo: CLIENT_CONFIG.AUTH_PATHS.RESET_PASSWORD_PATH });
        if (error) {
            setFailed(true);
            return;
        }
        // Same message whether or not the account exists, so registered emails are not revealed.
        setSentTo(email);
    }

    if (sentTo) {
        return (
            <div role="status" className="rounded-lg border border-purple-100 bg-purple-50 p-4 text-sm text-gray-700">
                <div className="mb-2 flex items-center gap-2 font-medium text-gray-900">
                    <MailCheck className="size-4 text-purple-600" />
                    Check your inbox
                </div>
                If an AutoFork account uses <span className="font-medium">{sentTo}</span>, we sent it a link to reset the password. The
                link works for one hour. Check your spam folder if you do not see it.
            </div>
        );
    }

    return (
        <>
            {failed && (
                <AuthErrorAlert title="Could not send the link" onDismiss={() => setFailed(false)}>
                    <p>Something went wrong. Please try again in a moment.</p>
                </AuthErrorAlert>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <BusyButton type="submit" busy={isSubmitting} busyLabel="Sending link" disabled={!isValid}>
                        Send reset link
                    </BusyButton>
                </form>
            </Form>
        </>
    );
}
