"use client";

import { cn } from "@/lib/utils";
import { GlowBadge } from "@/components/effects/TextEffects";
import { SplitText } from "@/components/effects/SplitText";
import { TiltedCard } from "@/components/effects/TiltedCard";
import { Threads } from "@/components/effects/Threads";
import { GitBranch, Cpu, Eye, ArrowDown } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: GitBranch,
    title: "Connect your repositories",
    description:
      "Install the Audoclyphia GitHub App with one click. Select which repositories you want to include — individual repos or your entire organization. No code changes required.",
    detail:
      "Works with public and private repos. Supports GitHub organizations, monorepos, and multi-language codebases.",
    color: "teal",
  },
  {
    number: "02",
    icon: Cpu,
    title: "AI agents ingest & analyze",
    description:
      "Our multi-agent system dispatches specialized agents per repository. They parse your codebase, extract entities, build a cross-repository knowledge graph, and identify documentation gaps.",
    detail:
      "Agents run in parallel. A shared Knowledge Graph links types, APIs, and events across all your repos simultaneously.",
    color: "ember",
  },
  {
    number: "03",
    icon: Eye,
    title: "Documentation is generated",
    description:
      "Within minutes, all documentation artifacts are generated, reviewed by a QA verifier agent, and delivered. View them in the Audoclyphia dashboard or push them directly to your repositories.",
    detail:
      "All artifacts are version-controlled. Updates trigger incrementally on each push — only what changed gets re-generated.",
    color: "teal",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative py-24 px-6 scroll-mt-16 overflow-hidden"
      aria-labelledby="how-heading"
    >
      {/* Interactive WebGL background */}
      <Threads
        color={[0.04, 0.75, 0.70]}
        amplitude={0.8}
        distance={0.3}
        enableMouseInteraction={true}
        className="opacity-40"
      />
      {/* Subtle separator line */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-24"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--border))",
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-5xl relative z-10 pointer-events-none">
        {/* Section header */}
        <div className="text-center mb-20 pointer-events-auto">
          <GlowBadge variant="teal" className="mb-4">
            How it works
          </GlowBadge>
          <h2
            id="how-heading"
            className="font-serif text-4xl md:text-5xl text-foreground mb-4"
          >
            <SplitText text="From repo to docs in" />{" "}
            <span className="italic text-[var(--teal)]"><SplitText text="minutes." delay={0.3} /></span>
          </h2>
          <p className="font-sans text-muted-foreground text-lg max-w-xl mx-auto">
            Three steps. No CLI. No config files. No manual writing.
          </p>
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-0 pointer-events-auto">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isLast = i === STEPS.length - 1;

            return (
              <div key={step.number} className="relative flex gap-8">
                {/* Left — number + connector line */}
                <div className="flex flex-col items-center gap-0 flex-shrink-0 w-16">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center",
                      "border font-mono text-sm font-semibold",
                      "transition-all duration-300",
                      step.color === "teal"
                        ? "border-[var(--teal)]/40 bg-[var(--teal)]/8 text-[var(--teal)]"
                        : "border-[var(--ember)]/40 bg-[var(--ember)]/8 text-[var(--ember)]"
                    )}
                  >
                    {step.number}
                  </div>
                  {!isLast && (
                    <div
                      className="flex-1 w-px mt-2"
                      style={{
                        background:
                          "linear-gradient(to bottom, var(--border), transparent)",
                        minHeight: "4rem",
                      }}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Right — content */}
                <div
                  className={cn(
                    "group flex-1 pb-12",
                    isLast && "pb-0"
                  )}
                >
                  <TiltedCard rotateAmplitude={8} scaleOnHover={1.02} className="w-full">
                    <div
                      className={cn(
                        "rounded-xl border border-[var(--border)] p-6 md:p-8",
                        "bg-[var(--card)] transition-all duration-300",
                        "hover:border-[var(--teal)]/25",
                        "hover:shadow-[0_0_32px_rgba(10,190,180,0.08)]"
                      )}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <span
                          className={cn(
                            "p-2.5 rounded-lg flex-shrink-0",
                            step.color === "teal"
                              ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                              : "bg-[var(--ember)]/10 text-[var(--ember)]"
                          )}
                        >
                          <Icon size={22} strokeWidth={1.5} />
                        </span>
                        <h3 className="font-serif text-2xl text-foreground mt-1">
                          {step.title}
                        </h3>
                      </div>

                      <p className="font-sans text-muted-foreground leading-relaxed mb-3 text-[15px]">
                        {step.description}
                      </p>

                      <p
                        className={cn(
                          "font-mono text-xs leading-relaxed",
                          "px-3 py-2 rounded-lg border",
                          step.color === "teal"
                            ? "text-[var(--teal)] border-[var(--teal)]/15 bg-[var(--teal)]/5"
                            : "text-[var(--ember)] border-[var(--ember)]/15 bg-[var(--ember)]/5"
                        )}
                      >
                        ↳ {step.detail}
                      </p>
                    </div>
                  </TiltedCard>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
