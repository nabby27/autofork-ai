import { Separator } from "@/shadcn/components/ui/separator";

export function OrDivider() {
    return (
        <div className="my-6 flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs tracking-wide text-gray-400 uppercase">or</span>
            <Separator className="flex-1" />
        </div>
    );
}
