import { LandingNav } from "@/components/marketing/LandingNav";
import { HeroSection } from "@/components/marketing/HeroSection";
import { FeaturesSection } from "@/components/marketing/FeaturesSection";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { LandingFooter } from "@/components/marketing/LandingFooter";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { ScrollVelocity } from "@/components/effects/ScrollVelocity";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audoclyphia — AI-Powered Cross-Repository Documentation",
  description:
    "Connect your GitHub repos. Let our AI multi-agent system automatically generate READMEs, API docs, UML diagrams, inline comments, and changelogs — across all repositories simultaneously.",
};

export default function LandingPage() {
  return (
    <AuroraBackground className="min-h-screen">
      <LandingNav />
      <main>
        <HeroSection />
        <FeaturesSection />
        {/* ScrollVelocity ticker — acts as an organic separator */}
        <div className="relative overflow-hidden py-8 opacity-30" aria-hidden="true">
          <ScrollVelocity
            texts={[
              "README Generation · API Documentation · UML Diagrams · Changelogs · Inline Comments ·",
              "Knowledge Graph · Multi-Agent AI · Real-Time Sync · Cross-Repo Analysis · GitHub Integration ·",
            ]}
            velocity={60}
            numCopies={2}
            className="font-mono text-xs text-[var(--teal)] uppercase tracking-widest"
          />
        </div>
        <HowItWorksSection />
        <PricingSection />
        
        {/* Secondary ScrollVelocity ticker — trust signals and symmetry */}
        <div className="relative overflow-hidden py-8 opacity-30 mt-12" aria-hidden="true">
          <ScrollVelocity
            texts={[
              "312 knowledge graph nodes · 28 cross-repo connections · 47 inline comments added · 100% open-source ·",
              "Trusted by 10,000+ developers · 99.9% uptime · SOC2 Compliant · Real-time sync ·",
            ]}
            velocity={-50}
            numCopies={2}
            className="font-mono text-xs text-[var(--ember)] uppercase tracking-widest"
          />
        </div>
      </main>
      <LandingFooter />
    </AuroraBackground>
  );
}
