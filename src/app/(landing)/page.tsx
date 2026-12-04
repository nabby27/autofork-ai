import { HeroSection } from './_sections/HeroSection/HeroSection'
import { ProblemsSection } from './_sections/ProblemSection/ProblemsSection'
import { HowItWorksSection } from './_sections/HowItWorksSection/HowItWorksSection'
import { FeaturesSection } from './_sections/FeaturesSection/FeaturesSection'
import { EarlyAccessSection } from './_sections/EarlyAccessSection/EarlyAccessSection'
import { CTASection } from './_sections/CTASection/CTASection'
import { ShareSection } from './_sections/ShareSection/ShareSection'
import { Header } from './_components/Header'
import { Footer } from './_components/Footer'
import { getMetadata } from '@/app/_seo/metadata'
import { getCurrentUser } from '@/core/identity'

export const metadata = getMetadata({
    alternates: {
        canonical: '/',
    }
})

export default async function LandingPage() {
    const isSignedIn = (await getCurrentUser())?.isEmailVerified() ?? false

    return (
        <div className="min-h-screen bg-white">
            <Header isSignedIn={isSignedIn} />
            <HeroSection />
            <ProblemsSection />
            <HowItWorksSection />
            <FeaturesSection />
            <EarlyAccessSection />
            <CTASection />
            <ShareSection />
            <Footer />
        </div>
    )
}
