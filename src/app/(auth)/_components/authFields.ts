import { z } from "zod";
import { PasswordPolicy } from "@/core/identity/domain/PasswordPolicy";
import { Email } from "@/core/shared/domain/Email";

export const nameField = z.string().trim().min(1, "Enter your name.");
export const emailField = z
    .string()
    .trim()
    .min(1, "Enter your email.")
    .refine(Email.isValid, "Enter a valid email address.");
export const passwordField = z.string().refine(PasswordPolicy.isSatisfiedBy, PasswordPolicy.requirement);
export const confirmPasswordField = z.string().min(1, "Confirm your password.");

export const passwordsMatch: [
    (values: { password: string; confirmPassword: string }) => boolean,
    { message: string; path: PropertyKey[] },
] = [
    (values) => values.password === values.confirmPassword,
    { message: "Passwords do not match.", path: ["confirmPassword"] },
];
