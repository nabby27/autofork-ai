import { Loader2 } from "lucide-react";
import { Button } from "@/shadcn/components/ui/button";
import { cn } from "@/shadcn/lib/utils";

type BusyButtonProps = React.ComponentProps<typeof Button> & {
    busy?: boolean;
    busyLabel?: string;
};

export function BusyButton({ busy = false, busyLabel, disabled, children, className, ...props }: BusyButtonProps) {
    return (
        <Button
            disabled={disabled || busy}
            aria-busy={busy}
            className={cn(
                "h-10 w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm hover:from-purple-700 hover:to-blue-700",
                className,
            )}
            {...props}
        >
            {busy ? (
                <>
                    <Loader2 className="animate-spin" />
                    {busyLabel ?? children}
                </>
            ) : (
                children
            )}
        </Button>
    );
}
