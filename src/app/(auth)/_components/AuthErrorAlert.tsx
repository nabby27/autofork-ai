"use client";

import { AlertCircle, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/shadcn/components/ui/alert";

type AuthErrorAlertProps = {
    title: string;
    children: React.ReactNode;
    onDismiss: () => void;
};

export function AuthErrorAlert({ title, children, onDismiss }: AuthErrorAlertProps) {
    return (
        <Alert variant="destructive" className="relative mb-6 pr-10" role="alert">
            <AlertCircle />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{children}</AlertDescription>
            <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss"
                className="absolute top-3 right-3 rounded-sm text-current opacity-70 transition-opacity hover:opacity-100"
            >
                <X className="size-4" />
            </button>
        </Alert>
    );
}
