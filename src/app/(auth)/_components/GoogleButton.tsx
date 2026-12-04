"use client";

import { Google } from "@ridemountainpig/svgl-react";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { authClient as defaultAuthClient, type AuthClient } from "@/app/_auth/authClient";
import { postLoginDestination, withRedirectTo } from "@/app/_auth/authLinks";
import { Button } from "@/shadcn/components/ui/button";

type GoogleButtonProps = {
    returnPath: string;
    redirectTo?: string | null;
    authClient?: AuthClient;
};

export function GoogleButton({ returnPath, redirectTo, authClient = defaultAuthClient }: GoogleButtonProps) {
    const [busy, setBusy] = useState(false);

    async function continueWithGoogle() {
        setBusy(true);
        const { error } = await authClient.signIn.social({
            provider: "google",
            callbackURL: postLoginDestination(redirectTo),
            errorCallbackURL: withRedirectTo(returnPath, redirectTo),
        });
        if (error) {
            setBusy(false);
            window.location.assign(`${returnPath}?error=${encodeURIComponent(error.code ?? "oauth")}`);
        }
    }

    return (
        <Button type="button" variant="outline" className="h-10 w-full" disabled={busy} onClick={continueWithGoogle}>
            {busy ? <Loader2 className="animate-spin" /> : <Google />}
            Continue with Google
        </Button>
    );
}
