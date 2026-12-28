"use client";
import { cn } from "@/lib/utils";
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
import { handleLogin } from "@/app/_lib/auth";
import {
  ArrowRight02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";

const DEMO_EMAIL = "try102@gmail.com";
const DEMO_PASSWORD = "try102201";

const LOGIN_NOTICES: Record<string, string> = {
  "password-updated": "Password updated successfully. Please log in again.",
};

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const searchParams = useSearchParams();
  const noticeKey = searchParams.get("notice") || "";
  const message = LOGIN_NOTICES[noticeKey] ?? null;
  const [state, formAction, isPending] = useActionState(handleLogin, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const inputClass =
    "bg-background/60 dark:bg-background/60 border border-border dark:border-white/15 h-12 rounded-md focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40 placeholder:text-muted-foreground/70 transition-all duration-200";

  return (
    <div className={cn("relative flex flex-col gap-6", className)} {...props}>
      <Card className="bg-white dark:bg-card/60 border border-border/70 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40 ring-0">
        <CardHeader className="px-0 pt-0 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">
            Guest Portal
          </p>
          <CardTitle className="font-serif text-3xl md:text-4xl font-medium tracking-wide text-foreground">
            Welcome Back.
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            Enter your email below to access your retreats.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0 pt-2">
          {/* Compact Demo Credentials Bar */}
          <div className="mb-6 px-3.5 py-2.5 rounded-xl bg-muted/40 dark:bg-white/[0.03] border border-border/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              Demo:{" "}
              <span className="text-foreground/85 font-medium">
                {DEMO_EMAIL}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail(DEMO_EMAIL);
                setPassword(DEMO_PASSWORD);
              }}
              className="text-primary hover:text-primary/80 font-medium underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
            >
              Fill Demo Account
            </button>
          </div>

          <form action={formAction}>
            <FieldGroup className="space-y-4">
              <Field>
                <FieldLabel
                  className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5 block"
                  htmlFor="email"
                >
                  Email
                </FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>
              <Field>
                <div className="flex items-center justify-between mb-1.5">
                  <FieldLabel
                    className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
                    htmlFor="password"
                  >
                    Password
                  </FieldLabel>
                  <a
                    href="#"
                    className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={cn(inputClass, "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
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
              </Field>
              {state?.error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-center">
                  <p className="text-sm font-medium text-destructive">
                    {state.error}
                  </p>
                </div>
              )}
              {!state?.error && message && (
                <div className="p-3 border border-border rounded-md text-center">
                  <p className="text-sm font-medium text-foreground">
                    {message}
                  </p>
                </div>
              )}
              <Field className="pt-2">
                <Button
                  disabled={isPending}
                  type="submit"
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all font-medium tracking-wide group cursor-pointer disabled:opacity-60"
                >
                  <span>{isPending ? "Signing In..." : "Sign In"}</span>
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
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="text-primary hover:text-primary/80 transition-colors font-medium"
                  >
                    Register
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
