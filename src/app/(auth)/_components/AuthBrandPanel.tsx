import { Clock, Languages, Zap } from "lucide-react";
import { HeroAnimatedBeam } from "@/app/(landing)/_sections/HeroSection/HeroAnimatedBeam";
import { ShineBorder } from "@/shadcn/components/magicui/shine-border";

const highlights = [
    { icon: Clock, label: "Save +10 hours per episode" },
    { icon: Languages, label: "Multi-language support" },
    { icon: Zap, label: "Works with any audio/video" },
];

export function AuthBrandPanel() {
    return (
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-purple-600 to-blue-600 lg:flex lg:flex-col lg:justify-center lg:p-12">
            <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-blue-300/20 blur-3xl" />

            <div className="relative mx-auto w-full max-w-lg">
                <h2 className="text-4xl leading-tight font-bold text-white">
                    Turn your voice into viral content
                    <span className="block text-purple-100">- in minutes.</span>
                </h2>
                <p className="mt-4 text-lg text-purple-100">
                    One recording in, blog posts, threads, newsletters and more out. Publish everywhere without rewriting anything.
                </p>

                <div className="relative mt-10 overflow-hidden rounded-xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
                    <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} />
                    <HeroAnimatedBeam className="mb-0" />
                </div>

                <ul className="mt-8 space-y-3">
                    {highlights.map(({ icon: Icon, label }) => (
                        <li key={label} className="flex items-center gap-3 text-sm text-purple-50">
                            <Icon className="size-4" />
                            {label}
                        </li>
                    ))}
                </ul>
            </div>
        </aside>
    );
}
