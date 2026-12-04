"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authClient as defaultAuthClient, type AuthClient } from "@/app/_auth/authClient";
import { postLoginDestination, withRedirectTo } from "@/app/_auth/authLinks";
import { CLIENT_CONFIG } from "@/config/clientConfig";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/components/ui/form";
import { Input } from "@/shadcn/components/ui/input";
import { AuthErrorAlert } from "../../_components/AuthErrorAlert";
import { PasswordPolicy } from "@/core/identity/domain/PasswordPolicy";
import { confirmPasswordField, emailField, nameField, passwordField, passwordsMatch } from "../../_components/authFields";
import { BusyButton } from "../../_components/BusyButton";
import { PasswordInput } from "../../_components/PasswordInput";

const registerSchema = z
    .object({ name: nameField, email: emailField, password: passwordField, confirmPassword: confirmPasswordField })
    .refine(...passwordsMatch);

type RegisterValues = z.infer<typeof registerSchema>;
type RegisterError = "email-in-use" | "unknown";

const EMAIL_IN_USE_CODES = ["USER_ALREADY_EXISTS", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"];

export function RegisterForm({ redirectTo, authClient = defaultAuthClient }: { redirectTo: string | null; authClient?: AuthClient }) {
    const router = useRouter();
    const [error, setError] = useState<RegisterError | null>(null);
    const form = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        mode: "onTouched",
        defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    });
    const { isSubmitting, isValid } = form.formState;

    async function onSubmit({ name, email, password }: RegisterValues) {
        setError(null);
        const { error } = await authClient.signUp.email({
            name,
            email,
            password,
            // Where the verification link lands.
            callbackURL: CLIENT_CONFIG.AUTH_PATHS.EMAIL_VERIFIED_PATH,
        });
        if (error) {
            setError(error.code && EMAIL_IN_USE_CODES.includes(error.code) ? "email-in-use" : "unknown");
            return;
        }
        router.push(postLoginDestination(redirectTo));
        router.refresh();
    }

    return (
        <>
            {error && (
                <AuthErrorAlert title="Sign up failed" onDismiss={() => setError(null)}>
                    {error === "email-in-use" ? (
                        <p>
                            An account with this email already exists.{" "}
                            <Link href={withRedirectTo(CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH, redirectTo)} className="font-medium underline">
                                Sign in instead
                            </Link>
                        </p>
                    ) : (
                        <p>Something went wrong while creating your account. Please try again.</p>
                    )}
                </AuthErrorAlert>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl>
                                    <Input autoComplete="name" placeholder="Your name" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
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
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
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
                                <FormLabel>Confirm password</FormLabel>
                                <FormControl>
                                    <PasswordInput autoComplete="new-password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <BusyButton type="submit" busy={isSubmitting} busyLabel="Creating account" disabled={!isValid}>
                        Create account
                    </BusyButton>
                </form>
            </Form>
        </>
    );
}
