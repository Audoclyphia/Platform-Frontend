"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { FloatingParticles } from "@/components/effects/TextEffects";
import { buttonVariants } from "@/components/ui/button";
import { BorderBeam } from "@/components/effects/BorderBeam";
import { GlowBadge } from "@/components/effects/TextEffects";
import { GradientText } from "@/components/effects/GradientText";
import { Check, ArrowRight } from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: { monthly: 0, annual: 0 },
    description: "For solo developers exploring automated documentation.",
    cta: "Get started",
    ctaHref: "/signup",
    highlight: false,
    features: [
      "Up to 3 repositories",
      "README & API docs generation",
      "5 documentation runs/month",
      "Public projects only",
      "Community support",
    ],
    missing: [
      "UML diagrams",
      "Changelogs",
      "Inline comments",
      "Private repositories",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: 29, annual: 19 },
    description: "For teams that want full documentation automation.",
    cta: "Start free trial",
    ctaHref: "/signup?plan=pro",
    highlight: true,
    badge: "Most popular",
    features: [
      "Unlimited repositories",
      "All 5 documentation types",
      "Unlimited runs",
      "Private repositories",
      "Up to 10 team members",
      "Real-time sync on push",
      "Cross-repo knowledge graph",
      "Priority support",
    ],
    missing: [],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    description: "For organizations that need custom integrations and SLAs.",
    cta: "Contact us",
    ctaHref: "mailto:hello@audoclyphia.com",
    highlight: false,
    features: [
      "Everything in Pro",
      "Unlimited team members",
      "Custom AI model fine-tuning",
      "On-premise deployment option",
      "SSO & SAML",
      "Audit logs",
      "Dedicated support & SLA",
      "Custom integrations",
    ],
    missing: [],
  },
];

export function PricingSection() {
  const [annual, setAnnual] = useState(false);

  return (
    <section
      id="pricing"
      className="relative py-24 px-6 scroll-mt-16 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]"
      aria-labelledby="pricing-heading"
    >
      {/* Floating particles background */}
      <FloatingParticles count={25} />

      <div className="relative mx-auto max-w-6xl" style={{ zIndex: 20 }}>
        {/* Header */}
        <div className="text-center mb-12">
          <GlowBadge variant="ember" className="mb-4">
            Pricing
          </GlowBadge>
          <h2
            id="pricing-heading"
            className="font-serif text-4xl md:text-5xl text-foreground mb-4"
          >
            Simple,{" "}
            <GradientText colors={["#0ABEB4", "#E8A84C", "#0ABEB4"]} animationSpeed={4} className="italic">
              transparent
            </GradientText>{" "}
            pricing.
          </h2>
          <p className="font-sans text-muted-foreground text-lg max-w-md mx-auto mb-8">
            Start free. Scale as your team grows. No hidden fees.
          </p>

          {/* Billing toggle */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-1 p-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-sm">
              <button
                onClick={() => setAnnual(false)}
                className={cn(
                  "px-6 py-2 rounded-lg text-sm font-sans font-semibold transition-all duration-300 cursor-pointer",
                  !annual
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] shadow-[0_0_12px_var(--teal-glow)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={cn(
                  "px-6 py-2 rounded-lg text-sm font-sans font-semibold transition-all duration-300 cursor-pointer flex items-center gap-2",
                  annual
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] shadow-[0_0_12px_var(--teal-glow)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                Annual
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--ember)] text-[var(--accent-foreground)] font-mono font-bold">
                  -35%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={cn(
                "relative rounded-2xl border p-7 flex flex-col gap-6",
                "transition-all duration-300",
                plan.highlight
                  ? "border-transparent bg-[var(--card)] shadow-[0_0_48px_rgba(10,190,180,0.12)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border)]/80"
              )}
            >
              {plan.highlight && (
                <BorderBeam size={300} duration={12} delay={9} colorFrom="var(--teal)" colorTo="var(--ember)" />
              )}
              {/* Popular badge */}
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full bg-[var(--teal)] text-[var(--primary-foreground)] text-xs font-sans font-semibold whitespace-nowrap">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan header */}
              <div>
                <div className="font-sans text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {plan.name}
                </div>
                <div className="font-serif text-4xl text-foreground mb-2">
                  {plan.price === null ? (
                    <span>Custom</span>
                  ) : plan.price.monthly === 0 ? (
                    <span>Free</span>
                  ) : (
                    <span>
                      ${annual ? plan.price.annual : plan.price.monthly}
                      <span className="font-sans text-base text-muted-foreground font-normal">
                        /mo
                      </span>
                    </span>
                  )}
                </div>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  {plan.description}
                </p>
              </div>

              {/* CTA */}
              <Link
                href={plan.ctaHref}
                className={cn(
                  buttonVariants(),
                  "w-full font-sans font-medium transition-all duration-200",
                  plan.highlight
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_20px_var(--teal-glow)]"
                    : "border border-[var(--border)] bg-transparent text-foreground hover:border-[var(--teal)]/40 hover:bg-[var(--teal)]/5"
                )}
              >
                  {plan.cta}
                  <ArrowRight size={14} className="ml-2" />
              </Link>

              {/* Features */}
              <ul className="flex flex-col gap-2.5" role="list">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      size={14}
                      className="text-[var(--teal)] mt-0.5 flex-shrink-0"
                      strokeWidth={2.5}
                    />
                    <span className="font-sans text-sm text-foreground/80">
                      {f}
                    </span>
                  </li>
                ))}
                {plan.missing.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 opacity-35"
                  >
                    <span className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 flex items-center justify-center text-muted-foreground">
                      —
                    </span>
                    <span className="font-sans text-sm text-muted-foreground line-through">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center font-sans text-xs text-muted-foreground mt-8">
          All plans include a 14-day free trial. No credit card required. Cancel anytime.
        </p>
      </div>
    </section>
  );
}
