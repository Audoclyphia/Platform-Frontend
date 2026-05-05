"use client";

import { cn } from "@/lib/utils";
import { GlowBadge } from "@/components/effects/TextEffects";
import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { BorderBeam } from "@/components/effects/BorderBeam";
import { BlurText } from "@/components/effects/BlurText";
import { Github } from "@/components/ui/social-icons";
import {
  FileText,
  GitBranch,
  Network,
  Code2,
  ScrollText,
  MessageSquareCode,
  Sparkles,
  Zap,
  RefreshCw,
} from "lucide-react";

const DOC_TYPES = [
  {
    icon: FileText,
    title: "README Generation",
    description:
      "Beautifully structured READMEs with badges, usage examples, and architecture overviews — inferred directly from your code.",
    color: "teal",
    tag: "Phase 1",
    colSpan: "sm:col-span-3 lg:col-span-2",
  },
  {
    icon: Code2,
    title: "API Documentation",
    description:
      "Full OpenAPI specs and human-readable API references extracted from your routes, docstrings, and TypeScript interfaces.",
    color: "ember",
    tag: "Phase 1",
    colSpan: "sm:col-span-3 lg:col-span-2",
  },
  {
    icon: Network,
    title: "UML Diagrams",
    description:
      "Sequence diagrams, class diagrams, and component maps auto-generated from your codebase structure and relationships.",
    color: "teal",
    tag: "Phase 1",
    colSpan: "sm:col-span-6 lg:col-span-2",
  },
  {
    icon: ScrollText,
    title: "Changelogs",
    description:
      "Contextual changelogs derived from your git history, PR messages, and code diffs — formatted to Keep a Changelog standards.",
    color: "ember",
    tag: "Phase 1",
    colSpan: "sm:col-span-3 lg:col-span-3",
  },
  {
    icon: MessageSquareCode,
    title: "Inline Comments",
    description:
      "Intelligent inline documentation injected directly into your source files — functions, classes, and complex logic explained.",
    color: "teal",
    tag: "Phase 1",
    colSpan: "sm:col-span-3 lg:col-span-3",
  },
  {
    icon: GitBranch,
    title: "Cross-Repo Knowledge Graph",
    description:
      "A living graph that understands relationships between all your repositories — shared types, APIs, events, and dependencies.",
    color: "ember",
    tag: "Core Engine",
    colSpan: "sm:col-span-6 lg:col-span-6",
  },
];

const PLATFORM_FEATURES = [
  {
    icon: Sparkles,
    title: "Multi-Agent AI",
    body: "Specialized agents for each doc type run in parallel, coordinated by an orchestrator that understands your entire codebase.",
  },
  {
    icon: Zap,
    title: "Real-Time Updates",
    body: "Push to GitHub — documentation updates propagate automatically via webhook-triggered generation pipelines.",
  },
  {
    icon: RefreshCw,
    title: "Always in Sync",
    body: "No staleness. Every merge triggers a targeted re-generation of only the affected documentation artifacts.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative py-24 px-6 scroll-mt-16"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <div className="text-center mb-16">
          <GlowBadge variant="ember" className="mb-4">
            What gets generated
          </GlowBadge>
          <BlurText
            text="One engine. Every document type."
            className="font-serif text-4xl md:text-5xl text-foreground mb-4"
          />
          <p className="font-sans text-muted-foreground text-lg max-w-2xl mx-auto">
            Audoclyphia covers the full spectrum of software documentation — not
            just READMEs. Connect once, get everything.
          </p>
        </div>

        {/* Doc type cards — 6-col Bento grid */}
        <div className="grid grid-cols-1 sm:grid-cols-6 lg:grid-cols-6 gap-5 mb-20">
          {DOC_TYPES.map((doc) => {
            const Icon = doc.icon;
            const isCore = doc.tag === "Core Engine";
            
            return (
              <SpotlightCard
                key={doc.title}
                className={cn("group p-8 relative overflow-hidden", doc.colSpan)}
                spotlightColor={doc.color === "teal" ? "rgba(10, 190, 180, 0.12)" : "rgba(232, 168, 76, 0.12)"}
              >
                {isCore && <BorderBeam size={200} duration={12} delay={9} colorFrom="var(--ember)" colorTo="transparent" />}
                
                {/* Top row */}
                <div className="flex items-start justify-between mb-4">
                  <span
                    className={cn(
                      "p-2.5 rounded-lg",
                      doc.color === "teal"
                        ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                        : "bg-[var(--ember)]/10 text-[var(--ember)]"
                    )}
                  >
                    <Icon size={20} strokeWidth={1.5} />
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] px-2 py-0.5 rounded-full border",
                      doc.tag === "Core Engine"
                        ? "text-[var(--ember)] border-[var(--ember)]/20 bg-[var(--ember)]/5"
                        : "text-[var(--teal)] border-[var(--teal)]/20 bg-[var(--teal)]/5"
                    )}
                  >
                    {doc.tag}
                  </span>
                </div>

                <h3 className="font-serif text-xl text-foreground mb-2">
                  {doc.title}
                </h3>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  {doc.description}
                </p>

                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--background)] to-transparent opacity-10" />
              </SpotlightCard>
            );
          })}
        </div>

        {/* Platform features — horizontal */}
        <div className="border border-[var(--border)] rounded-2xl bg-[var(--card)] p-8 md:p-12">
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
            {PLATFORM_FEATURES.map((pf) => {
              const Icon = pf.icon;
              return (
                <div key={pf.title} className="pt-6 md:pt-0 md:px-8 first:pt-0 first:pl-0 last:pr-0">
                  <Icon
                    size={22}
                    className="text-[var(--teal)] mb-3"
                    strokeWidth={1.5}
                  />
                  <h3 className="font-serif text-lg text-foreground mb-2">
                    {pf.title}
                  </h3>
                  <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                    {pf.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
