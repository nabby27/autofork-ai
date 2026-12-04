import Image from 'next/image'
import Link from 'next/link'
import { CLIENT_CONFIG } from '@/config/clientConfig'
import { Button } from '@/shadcn/components/ui/button'

const BRAND_BUTTON = 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm hover:from-purple-700 hover:to-blue-700'

export function Header({ isSignedIn }: { isSignedIn: boolean }) {
    return (
        <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                        <Image
                            src="/assets/logo/autofork-logo.svg"
                            alt="AutoFork Logo"
                            width={32}
                            height={32}
                            className="object-contain"
                        />
                    </div>
                    <span className="text-xl font-bold text-gray-900">{CLIENT_CONFIG.APP.NAME}</span>
                </div>

                <nav aria-label="Account" className="flex items-center gap-2">
                    {isSignedIn ? (
                        <Button asChild className={BRAND_BUTTON}>
                            <Link href={CLIENT_CONFIG.AUTH_PATHS.AFTER_LOGIN_PATH}>Go to dashboard</Link>
                        </Button>
                    ) : (
                        <>
                            <Button asChild variant="outline">
                                <Link href={CLIENT_CONFIG.AUTH_PATHS.SIGN_IN_PATH}>Sign in</Link>
                            </Button>
                            <Button asChild className={BRAND_BUTTON}>
                                <Link href={CLIENT_CONFIG.AUTH_PATHS.REGISTER_PATH}>Register</Link>
                            </Button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    )
}
