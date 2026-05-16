"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { FloatingParticles } from "@/components/effects/TextEffects";
import { buttonVariants } from "@/components/ui/button";
import { BorderBeam } from "@/components/effects/BorderBeam";
import { GlowBadge } from "@/components/effects/TextEffects";
import { GradientText } from "@/components/effects/GradientText";
import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { Check, ArrowRight, Sparkles, Rocket } from "lucide-react";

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
  // Early Access state - requested to be enabled for now
  const isEarlyAccess = true;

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
          <div className="flex justify-center mb-6">
            <GlowBadge variant={isEarlyAccess ? "teal" : "ember"} className="px-4 py-1.5 flex gap-2 items-center">
              {isEarlyAccess ? "EARLY ACCESS PROMOTION" : "Pricing"}
            </GlowBadge>
          </div>

          <h2
            id="pricing-heading"
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-6 max-w-3xl mx-auto leading-tight"
          >
            {isEarlyAccess ? (
              <>
                All features are currently{" "}
                <GradientText colors={["#0ABEB4", "#E8A84C", "#0ABEB4"]} animationSpeed={4} className="italic">
                  free
                </GradientText>
                {" "}for early adopters.
              </>
            ) : (
              <>
                Simple,{" "}
                <GradientText colors={["#0ABEB4", "#E8A84C", "#0ABEB4"]} animationSpeed={4} className="italic">
                  transparent
                </GradientText>{" "}
                pricing.
              </>
            )}
          </h2>

          <p className="font-sans text-muted-foreground text-lg max-w-2xl mx-auto mb-10">
            {isEarlyAccess
              ? "We're building the future of documentation. Join now to get full Pro access at no cost while we're in early access."
              : "Start free. Scale as your team grows. No hidden fees."}
          </p>

          {!isEarlyAccess && (
            /* Billing toggle - only show when not in early access */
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
          )}
        </div>

        {/* Early Access Highlight Card */}
        {isEarlyAccess && (
          <div className="mb-16 max-w-3xl mx-auto">
            <SpotlightCard
              className="p-8 border-[var(--teal)]/30 bg-[var(--teal)]/5 backdrop-blur-md relative overflow-hidden group"
              spotlightColor="rgba(10, 190, 180, 0.15)"
            >
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
                    <Rocket className="text-[var(--teal)]" size={20} />
                    <span className="font-mono text-[var(--teal)] text-xs tracking-[0.2em] uppercase font-bold">
                      Limited Time Opportunity
                    </span>
                  </div>
                  <h3 className="font-serif text-3xl text-foreground mb-3">
                    Unlock <span className="italic text-[var(--ember)]">Pro</span> for Life-ish*
                  </h3>
                  <p className="font-sans text-muted-foreground text-sm leading-relaxed mb-6 max-w-md">
                    Sign up during our early access phase and enjoy every single feature completely free of charge.
                  </p>
                  <Link
                    href="/signup"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "px-10 py-6 rounded-xl font-sans font-bold text-lg bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 shadow-[0_0_30px_var(--teal-glow)] transition-all hover:scale-[1.02] group"
                    )}
                  >
                    Claim Free Pro Access
                    <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                <div className="hidden md:flex flex-col gap-3 min-w-[200px]">
                  {[
                    "Unlimited Repositories",
                    "Private Repo Support",
                    "Full Knowledge Graph",
                    "No Credit Card Required"
                  ].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3 py-1.5 px-4 rounded-lg bg-white/5 border border-white/10">
                      <Check size={16} className="text-[var(--teal)]" />
                      <span className="font-sans text-xs font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
              <BorderBeam size={200} duration={8} colorFrom="var(--teal)" colorTo="var(--ember)" />
            </SpotlightCard>
            <p className="text-center text-[10px] text-muted-foreground mt-4 font-mono opacity-50 uppercase tracking-widest">
              * Free access continues until we exit beta. Early adopters will receive a permanent discount.
            </p>
          </div>
        )}

        {/* Plan cards - visually disabled when in early access */}
        <div className={cn(
          "grid md:grid-cols-3 gap-5 transition-all duration-700",
          isEarlyAccess && "opacity-40 blur-[1px] grayscale-[0.2] pointer-events-none scale-[0.98] origin-top"
        )}>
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
              {plan.highlight && !isEarlyAccess && (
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
                href={isEarlyAccess ? "/signup" : plan.ctaHref}
                className={cn(
                  buttonVariants(),
                  "w-full font-sans font-medium transition-all duration-200",
                  plan.highlight
                    ? "bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_20px_var(--teal-glow)]"
                    : "border border-[var(--border)] bg-transparent text-foreground hover:border-[var(--teal)]/40 hover:bg-[var(--teal)]/5"
                )}
              >
                {isEarlyAccess ? "Join Early Access" : plan.cta}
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
          {isEarlyAccess
            ? "Limited slots available for the free Pro promotion. Subject to terms."
            : "All plans include a 14-day free trial. No credit card required. Cancel anytime."}
        </p>
      </div>
    </section>
  );
}
