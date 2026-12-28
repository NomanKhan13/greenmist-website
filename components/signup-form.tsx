"use client";
import { handleRegister } from "@/app/_lib/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  ArrowRight02Icon,
  Mail02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useActionState, useState } from "react";

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<typeof Card>) {
  const [state, formAction, isPending] = useActionState(handleRegister, null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const inputClass =
    "bg-background/60 dark:bg-background/60 border border-border dark:border-white/15 h-12 rounded-md focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40 placeholder:text-muted-foreground/70 transition-all duration-200";

  return (
    <div className={cn("relative flex flex-col gap-6", className)}>
      <Card
        className="bg-white dark:bg-card/60 border border-border/70 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40 ring-0"
        {...props}
      >
        <CardHeader className="px-0 pt-0 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">
            Guest Portal
          </p>
          <CardTitle className="font-serif text-3xl md:text-4xl font-medium tracking-wide text-foreground">
            {state?.success ? "Account Created." : "Create Your Account."}
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            {state?.success
              ? "You're almost there."
              : "Enter your information below to create your account."}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0 pt-2">
          {state?.success ? (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-5 animate-in fade-in zoom-in duration-500">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center shadow-inner shadow-primary/20">
                <HugeiconsIcon
                  icon={Mail02Icon}
                  className="h-8 w-8 text-primary"
                  strokeWidth={1.5}
                />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-medium text-foreground">
                  Check your email
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                  {state.message}
                </p>
              </div>
              <Button
                asChild
                className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all tracking-wide"
              >
                <Link href="/account">My Profile</Link>
              </Button>
            </div>
          ) : (
            <form action={formAction}>
              <FieldGroup className="space-y-4">
                <Field>
                  <FieldLabel
                    htmlFor="name"
                    className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5 block"
                  >
                    Full Name
                  </FieldLabel>
                  <Input
                    id="name"
                    name="fullName"
                    type="text"
                    placeholder="Your full name"
                    className={inputClass}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="email"
                    className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5 block"
                  >
                    Email
                  </FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    className={inputClass}
                    required
                  />
                  <FieldDescription className="text-[11px] text-muted-foreground/80 mt-1.5">
                    We won&apos;t share your email with anyone else.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="password"
                    className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5 block"
                  >
                    Password
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      className={cn(inputClass, "pr-11")}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer p-1"
                    >
                      <HugeiconsIcon
                        icon={showPassword ? ViewOffSlashIcon : ViewIcon}
                        size={18}
                        strokeWidth={1.5}
                      />
                    </button>
                  </div>
                  <FieldDescription className="text-[11px] text-muted-foreground/80 mt-1.5">
                    Must be at least 8 characters long.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="confirm-password"
                    className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5 block"
                  >
                    Confirm Password
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      name="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      className={cn(inputClass, "pr-11")}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      aria-pressed={showConfirmPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer p-1"
                    >
                      <HugeiconsIcon
                        icon={showConfirmPassword ? ViewOffSlashIcon : ViewIcon}
                        size={18}
                        strokeWidth={1.5}
                      />
                    </button>
                  </div>
                </Field>

                <Field className="pt-2">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all font-medium tracking-wide group cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {isPending ? "Creating Account..." : "Create Account"}
                    </span>
                    {!isPending && (
                      <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        size={18}
                        strokeWidth={1.75}
                        className="ml-2 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    )}
                  </Button>
                  <FieldDescription className="text-center mt-6 text-sm">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      Sign In
                    </Link>
                  </FieldDescription>
                </Field>
              </FieldGroup>

              {state?.error && (
                <div className="mt-6 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-center">
                  <p className="text-sm font-medium text-destructive">
                    {state.error}
                  </p>
                </div>
              )}
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
