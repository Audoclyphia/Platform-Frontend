"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ShimmerText, GlowBadge, RevealText } from "@/components/effects/TextEffects";
import { Particles } from "@/components/effects/Particles";
import { DecryptText } from "@/components/effects/DecryptText";
import { GridBackground } from "@/components/effects/AuroraBackground";
import { CountUp } from "@/components/effects/CountUp";
import { Github } from "@/components/ui/social-icons";
import { ArrowRight, Zap } from "lucide-react";

// Mock terminal code for hero visual
const DEMO_CODE = `# Audoclyphia detected 3 repos in "acme-org"
✦ Generating documentation...

[██████████████████░░] 92%  api-gateway
  ↳ README.md        ✓ updated
  ↳ openapi.yaml     ✓ generated
  ↳ CHANGELOG.md     ✓ generated

[████████████████████] 100% auth-service
  ↳ README.md        ✓ updated
  ↳ inline-comments  ✓ 47 added
  ↳ uml/sequence.svg ✓ generated

[████████████████████] 100% frontend
  ↳ README.md        ✓ updated
  ↳ component-api.md ✓ generated

✦ Knowledge graph updated: 312 new nodes
✦ Cross-repo links:        28 connections
✦ Done in 42s`;

const STATS = [
  { value: "5 min", label: "avg. setup time" },
  { value: "5 types", label: "of docs generated" },
  { value: "∞", label: "repositories" },
];

export function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center pt-16 pb-24 px-6 overflow-hidden"
      aria-label="Hero"
    >
      <Particles
        particleCount={100}
        particleColors={["#0ABEB4", "#E8A84C", "#BFAD93"]}
        speed={0.03}
        particleBaseSize={150}
        alphaParticles
      />
      <GridBackground />

      <div className="relative z-10 mx-auto max-w-5xl text-center flex flex-col items-center gap-8">
        {/* Badge */}
        <RevealText delay={0.1}>
          <GlowBadge variant="teal">
            <Zap size={11} />
            AI-Powered · Multi-Agent · Cross-Repository
          </GlowBadge>
        </RevealText>

        {/* Headline */}
        <RevealText delay={0.2}>
          <h1
            className="font-serif text-5xl sm:text-6xl md:text-7xl leading-[1.1] tracking-tight max-w-3xl"
            style={{ fontWeight: 400 }}
          >
            Documentation that{" "}
            <ShimmerText speed={4} className="text-5xl sm:text-6xl md:text-7xl">
              writes itself
            </ShimmerText>
            <span className="block text-muted-foreground mt-2 italic">
              across every repo.
            </span>
          </h1>
        </RevealText>

        {/* Subheadline */}
        <RevealText delay={0.35}>
          <p className="font-sans text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Connect your GitHub repositories. Audoclyphia's multi-agent AI
            ingests your codebase, builds a cross-repository knowledge graph,
            and generates{" "}
            <span className="text-[var(--teal)] font-medium">READMEs</span>,{" "}
            <span className="text-[var(--ember)] font-medium">API docs</span>,{" "}
            <span className="text-[var(--teal)] font-medium">UML diagrams</span>,{" "}
            <span className="text-[var(--ember)] font-medium">changelogs</span>{" "}
            &amp; <span className="text-[var(--teal)] font-medium">inline comments</span> — automatically.
          </p>
        </RevealText>

        {/* CTAs */}
        <RevealText delay={0.5}>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-8 bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_32px_var(--teal-glow)] transition-all duration-300 font-sans font-semibold text-base group")}
            >
                Start for free
                <ArrowRight
                  size={16}
                  className="ml-2 group-hover:translate-x-1 transition-transform duration-200"
                />
            </Link>

            <Link
              href="https://github.com/Audoclyphia" target="_blank" rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 px-8 border-[var(--border)] text-foreground hover:border-[var(--teal)]/50 hover:bg-[var(--teal)]/5 transition-all duration-200 font-sans font-medium text-base")}
            >
                <Github size={16} className="mr-2" />
                View on GitHub
            </Link>
          </div>
        </RevealText>

        {/* Stats row */}
        <RevealText delay={0.65}>
          <div className="flex flex-wrap justify-center gap-8 pt-4">
            <div className="text-center">
              <div className="font-serif text-3xl text-[var(--ember)]">
                <CountUp from={0} to={5} duration={2} /> min
              </div>
              <div className="font-sans text-xs text-muted-foreground mt-0.5 uppercase tracking-wider">
                avg. setup time
              </div>
            </div>
            <div className="text-center">
              <div className="font-serif text-3xl text-[var(--ember)]">
                <CountUp from={0} to={5} duration={2.5} /> types
              </div>
              <div className="font-sans text-xs text-muted-foreground mt-0.5 uppercase tracking-wider">
                of docs generated
              </div>
            </div>
            <div className="text-center">
              <div className="font-serif text-3xl text-[var(--ember)]">∞</div>
              <div className="font-sans text-xs text-muted-foreground mt-0.5 uppercase tracking-wider">
                repositories
              </div>
            </div>
          </div>
        </RevealText>

        {/* Terminal demo visual */}
        <RevealText delay={0.8} className="w-full max-w-3xl">
          <div
            className="relative mt-8 rounded-xl overflow-hidden border border-[var(--border)] shadow-[0_0_80px_rgba(10,190,180,0.08)]"
            style={{ background: "var(--card)" }}
          >
            {/* Terminal chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)] bg-[var(--sidebar)]">
              <span className="w-3 h-3 rounded-full bg-[#FF5F57]" />
              <span className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
              <span className="w-3 h-3 rounded-full bg-[#28C840]" />
              <span className="ml-4 font-mono text-xs text-muted-foreground">
                <DecryptText text="audoclyphia — generate" speed={40} maxIterations={15} animateOn="view" />
              </span>
            </div>
            {/* Code */}
            <pre className="overflow-x-auto p-6 text-left font-mono text-xs sm:text-sm leading-relaxed text-[var(--papyrus)]">
              {DEMO_CODE.split("\n").map((line, i) => {
                const isTeal = line.includes("✓") || line.includes("✦");
                const isBar = line.includes("█");
                const isGray = line.includes("↳");
                return (
                  <div
                    key={i}
                    className={
                      isTeal ? "text-[var(--teal)]" :
                      isBar ? "text-[var(--ember)]" :
                      isGray ? "text-muted-foreground pl-4" :
                      ""
                    }
                  >
                    {line || "\u00A0"}
                  </div>
                );
              })}
            </pre>
          </div>
        </RevealText>
      </div>


    </section>
  );
}
