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
import { Eye, EyeOff, Loader2, ArrowRight, Check } from "lucide-react";
import { Github } from "@/components/ui/social-icons";
import { signIn } from "next-auth/react";

const signupSchema = z
  .object({
    displayName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];
  if (!password) return null;
  return (
    <ul className="flex flex-col gap-1 mt-1" role="list">
      {checks.map((c) => (
        <li
          key={c.label}
          className={cn(
            "flex items-center gap-1.5 font-sans text-xs transition-colors duration-200",
            c.ok ? "text-[var(--teal)]" : "text-muted-foreground"
          )}
        >
          <Check size={10} strokeWidth={3} className={c.ok ? "opacity-100" : "opacity-30"} />
          {c.label}
        </li>
      ))}
    </ul>
  );
}

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError,
  } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) });

  const passwordValue = watch("password", "");

  async function onSubmit(data: SignupFormData) {
    setIsLoading(true);
    try {
      // First call our backend to create the account
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          displayName: data.displayName,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Signup failed");
      }

      // If signup successful, sign in automatically
      await signIn("credentials", {
        email: data.email,
        password: data.password,
        callbackUrl: "/projects",
      });
    } catch (error: any) {
      setError("root", { message: error.message || "An error occurred during signup." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Header */}
      <div className="text-center mb-8">
        <GlowBadge variant="ember" className="mb-4 mx-auto">
          Get started free
        </GlowBadge>
        <h1 className="font-serif text-3xl text-foreground mb-2">
          Create your{" "}
          <span className="italic text-[var(--ember)]">account</span>
        </h1>
        <p className="font-sans text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[var(--teal)] hover:underline transition-all"
          >
            Sign in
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
            id="btn-google-signup"
          >
            {oauthLoading === "google" ? <Loader2 size={16} className="animate-spin" /> : <GoogleIcon />}
            Sign up with Google
          </Button>
          <Button
            variant="outline"
            className="w-full border-[var(--border)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5 transition-all duration-200 font-sans font-medium gap-3 h-11 cursor-pointer"
            onClick={() => {
              setOauthLoading("github");
              signIn("github", { callbackUrl: "/projects" });
            }}
            disabled={!!oauthLoading || isLoading}
            id="btn-github-signup"
          >
            {oauthLoading === "github" ? <Loader2 size={16} className="animate-spin" /> : <Github size={16} />}
            Sign up with GitHub
          </Button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-[var(--border)]" />
          <span className="font-sans text-xs text-muted-foreground">or with email</span>
          <div className="flex-1 h-px bg-[var(--border)]" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          {errors.root && (
            <div role="alert" className="px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm font-sans">
              {errors.root.message}
            </div>
          )}

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="displayName" className="font-sans text-sm text-foreground/80">
              Full name
            </Label>
            <Input
              id="displayName"
              type="text"
              autoComplete="name"
              placeholder="Ada Lovelace"
              className={cn(
                "h-11 font-sans bg-[var(--input)] border-[var(--border)]",
                "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
                errors.displayName && "border-red-500/50"
              )}
              {...register("displayName")}
            />
            {errors.displayName && (
              <p role="alert" className="text-xs text-red-400 font-sans">{errors.displayName.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="signup-email" className="font-sans text-sm text-foreground/80">
              Email address
            </Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={cn(
                "h-11 font-sans bg-[var(--input)] border-[var(--border)]",
                "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
                errors.email && "border-red-500/50"
              )}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="text-xs text-red-400 font-sans">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="signup-password" className="font-sans text-sm text-foreground/80">
              Password
            </Label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                className={cn(
                  "h-11 font-sans bg-[var(--input)] border-[var(--border)] pr-10",
                  "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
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
            <PasswordStrength password={passwordValue} />
            {errors.password && (
              <p role="alert" className="text-xs text-red-400 font-sans">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm password */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirmPassword" className="font-sans text-sm text-foreground/80">
              Confirm password
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                className={cn(
                  "h-11 font-sans bg-[var(--input)] border-[var(--border)] pr-10",
                  "focus-visible:ring-[var(--teal)] focus-visible:border-[var(--teal)]/50",
                  errors.confirmPassword && "border-red-500/50"
                )}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p role="alert" className="text-xs text-red-400 font-sans">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            id="btn-signup-submit"
            disabled={isLoading || !!oauthLoading}
            className="w-full h-11 bg-[var(--ember)] text-[var(--accent-foreground)] hover:bg-[var(--ember)]/90 hover:shadow-[0_0_20px_var(--ember-glow)] transition-all duration-200 font-sans font-semibold text-sm group cursor-pointer"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                Create account
                <ArrowRight size={14} className="ml-2 group-hover:translate-x-0.5 transition-transform duration-150" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
