"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  number: number;
  label: string;
}

const STEPS: Step[] = [
  { number: 1, label: "Connect GitHub" },
  { number: 2, label: "Review Repos" },
  { number: 3, label: "Create Project" },
  { number: 4, label: "Main Repo" },
  { number: 5, label: "Configure" },
];

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Onboarding progress" className="flex items-center gap-0">
      {STEPS.map((step, idx) => {
        const isDone = step.number < currentStep;
        const isActive = step.number === currentStep;
        const isLast = idx === STEPS.length - 1;

        return (
          <div key={step.number} className="flex items-center">
            {/* Step bubble */}
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-500 relative z-10",
                isDone && "bg-[var(--teal)] border-[var(--teal)] text-[var(--primary-foreground)] shadow-[0_0_12px_rgba(45,212,191,0.4)]",
                isActive && "bg-[var(--card)] border-[var(--teal)] text-[var(--teal)] shadow-[0_0_16px_rgba(45,212,191,0.6)] scale-110",
                !isDone && !isActive && "bg-[var(--card)] border-[var(--border)] text-muted-foreground/40"
              )}
              aria-current={isActive ? "step" : undefined}
            >
              {isDone ? (
                <Check size={12} strokeWidth={3} />
              ) : (
                <span className="text-[10px] font-mono font-bold">{step.number}</span>
              )}
            </div>

            {/* Connector */}
            {!isLast && (
              <div className="relative h-[2px] w-10 sm:w-16 overflow-hidden bg-[var(--border)]/40 rounded-full">
                <div
                  className={cn(
                    "absolute inset-0 bg-gradient-to-r from-[var(--teal)] to-[var(--teal)]/60 transition-all duration-1000 ease-in-out",
                    isDone ? "translate-x-0" : "-translate-x-full"
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function StepProgressBar({ currentStep }: StepIndicatorProps) {
  const currentLabel = STEPS.find(s => s.number === currentStep)?.label ?? "";
  const nextLabel = STEPS.find(s => s.number === currentStep + 1)?.label;

  return (
    <div className="flex items-center gap-6">
      <StepIndicator currentStep={currentStep} />
      <div className="hidden lg:flex items-center gap-2 border-l border-[var(--border)]/40 pl-6">
        <span className="text-xs font-medium text-[var(--teal)] tracking-wide">
          Step {currentStep} of {STEPS.length}
        </span>
        <span className="text-[10px] text-muted-foreground/60">—</span>
        <span className="text-xs text-muted-foreground">{currentLabel}</span>
        {nextLabel && (
          <span className="text-[10px] text-muted-foreground/40">
            · Next: {nextLabel}
          </span>
        )}
      </div>
    </div>
  );
}
