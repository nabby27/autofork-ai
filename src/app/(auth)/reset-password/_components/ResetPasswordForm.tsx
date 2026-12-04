"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authClient as defaultAuthClient, type AuthClient } from "@/app/_auth/authClient";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/components/ui/form";
import { AuthErrorAlert } from "../../_components/AuthErrorAlert";
import { PasswordPolicy } from "@/core/identity/domain/PasswordPolicy";
import { confirmPasswordField, passwordField, passwordsMatch } from "../../_components/authFields";
import { BusyButton } from "../../_components/BusyButton";
import { LinkNoLongerWorks } from "../../_components/LinkNoLongerWorks";
import { PasswordInput } from "../../_components/PasswordInput";

const resetPasswordSchema = z.object({ password: passwordField, confirmPassword: confirmPasswordField }).refine(...passwordsMatch);
type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm({ token, authClient = defaultAuthClient }: { token: string; authClient?: AuthClient }) {
    const router = useRouter();
    const [state, setState] = useState<"form" | "invalid-token" | "failed">("form");
    const form = useForm<ResetPasswordValues>({
        resolver: zodResolver(resetPasswordSchema),
        mode: "onTouched",
        defaultValues: { password: "", confirmPassword: "" },
    });
    const { isSubmitting, isValid } = form.formState;

    async function onSubmit({ password }: ResetPasswordValues) {
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) {
            setState(error.code === "INVALID_TOKEN" ? "invalid-token" : "failed");
            return;
        }
        router.replace(`${CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH}?passwordReset=1`);
    }

    if (state === "invalid-token") {
        return (
            <LinkNoLongerWorks
                description="Password reset links work once and for one hour. Request a new one to choose a new password."
                action={{ label: "Request a new link", href: "/forgot-password" }}
            />
        );
    }

    return (
        <>
            {state === "failed" && (
                <AuthErrorAlert title="Could not change the password" onDismiss={() => setState("form")}>
                    <p>Something went wrong. Please try again.</p>
                </AuthErrorAlert>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>New password</FormLabel>
                                <FormControl>
                                    <PasswordInput autoComplete="new-password" {...field} />
                                </FormControl>
                                <FormDescription>At least {PasswordPolicy.MIN_LENGTH} characters.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirm new password</FormLabel>
                                <FormControl>
                                    <PasswordInput autoComplete="new-password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <BusyButton type="submit" busy={isSubmitting} busyLabel="Changing password" disabled={!isValid}>
                        Change password
                    </BusyButton>
                </form>
            </Form>
        </>
    );
}
