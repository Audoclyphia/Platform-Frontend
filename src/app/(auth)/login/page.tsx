"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlowBadge } from "@/components/effects/TextEffects";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { Github } from "@/components/ui/social-icons";
import { signIn } from "next-auth/react";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

// SVG Google icon (official brand color)
function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error("Invalid email or password");
      }

      window.location.href = "/projects";
    } catch (error: any) {
      setError("root", { message: error.message || "Invalid email or password." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Header */}
      <div className="text-center mb-8">
        <GlowBadge variant="teal" className="mb-4 mx-auto">
          Welcome back
        </GlowBadge>
        <h1 className="font-serif text-3xl text-foreground mb-2">
          Sign in to{" "}
          <span className="italic text-[var(--teal)]">Audoclyphia</span>
        </h1>
        <p className="font-sans text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-[var(--teal)] hover:underline transition-all"
          >
            Sign up free
          </Link>
        </p>
      </div>

      {/* Card */}
      <div className="auth-card">
        {/* OAuth buttons */}
        <div className="flex flex-col gap-3 mb-6">
          <Button
            variant="outline"
            className="w-full border-[var(--border)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5 transition-all duration-200 font-sans font-medium gap-3 h-11 cursor-pointer"
            onClick={() => {
              setOauthLoading("google");
              signIn("google", { callbackUrl: "/projects" });
            }}
            disabled={!!oauthLoading || isLoading}
            id="btn-google-login"
          >
            {oauthLoading === "google" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>

          <Button
            variant="outline"
            className="w-full border-[var(--border)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5 transition-all duration-200 font-sans font-medium gap-3 h-11 cursor-pointer"
            onClick={() => {
              setOauthLoading("github");
              signIn("github", { callbackUrl: "/projects" });
            }}
            disabled={!!oauthLoading || isLoading}
            id="btn-github-login"
          >
            {oauthLoading === "github" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Github size={16} />
            )}
            Continue with GitHub
          </Button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-[var(--border)]" />
          <span className="font-sans text-xs text-muted-foreground">
            or continue with email
          </span>
          <div className="flex-1 h-px bg-[var(--border)]" />
        </div>

        {/* Email/password form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          {/* Root error */}
          {errors.root && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm font-sans"
            >
              {errors.root.message}
            </div>
          )}

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email" className="font-sans text-sm text-foreground/80">
              Email address
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={cn(
                "h-11 font-sans bg-[var(--input)] border-[var(--border)]",
                "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
                "transition-all duration-150",
                errors.email && "border-red-500/50 focus-visible:ring-red-500"
              )}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="text-xs text-red-400 font-sans">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="font-sans text-sm text-foreground/80">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="font-sans text-xs text-muted-foreground hover:text-[var(--teal)] transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className={cn(
                  "h-11 font-sans bg-[var(--input)] border-[var(--border)] pr-10",
                  "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
                  "transition-all duration-150",
                  errors.password && "border-red-500/50"
                )}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.password && (
              <p role="alert" className="text-xs text-red-400 font-sans">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            id="btn-login-submit"
            disabled={isLoading || !!oauthLoading}
            className="w-full h-11 bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_20px_var(--teal-glow)] transition-all duration-200 font-sans font-semibold text-sm group cursor-pointer"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                Sign in
                <ArrowRight
                  size={14}
                  className="ml-2 group-hover:translate-x-0.5 transition-transform duration-150"
                />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
