import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuroraBackground className="min-h-screen flex flex-col">
      {/* Top-left logo */}
      <div className="p-6">
        <Link href="/" aria-label="Back to home">
          <AnimatedLogo size="sm" />
        </Link>
      </div>

      {/* Centered auth card */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        {children}
      </div>

      {/* Bottom legal */}
      <div className="px-6 py-4 text-center">
        <p className="font-sans text-xs text-muted-foreground">
          By signing up you agree to our{" "}
          <Link href="/terms" className="underline hover:text-foreground transition-colors">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </AuroraBackground>
  );
}
