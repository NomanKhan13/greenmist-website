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
import { Mail02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useActionState } from "react";

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<typeof Card>) {
  const [state, formAction, isPending] = useActionState(handleRegister, null);

  return (
    <div className={cn("relative flex flex-col gap-6", className)} {...props}>
      <Card className="bg-transparent border-0 shadow-none ring-0" {...props}>
        <CardHeader className="px-0 pt-0 text-center">
          <CardTitle className="font-serif text-3xl tracking-wide">
            {state?.success ? "Account Created" : "Create an account"}
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            {state?.success
              ? "You're almost there."
              : "Enter your information below to create your account"}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 py-4">
          {state?.success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-5 animate-in fade-in zoom-in duration-500">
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
              <Button asChild className="w-full h-12 rounded-md tracking-wide">
                <Link href="/account">My Profile</Link>
              </Button>
            </div>
          ) : (
            /* --- FORM STATE --- */
            <form action={formAction}>
              <FieldGroup className="space-y-3 px-1">
                <Field>
                  <FieldLabel
                    htmlFor="name"
                    className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80 mb-1 block"
                  >
                    Full Name
                  </FieldLabel>
                  <Input
                    id="name"
                    name="fullName"
                    type="text"
                    placeholder="John Doe"
                    className="bg-transparent border-border dark:border-border/60 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="email"
                    className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80 mb-1 block"
                  >
                    Email
                  </FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="m@example.com"
                    className="bg-transparent border-border dark:border-border/60 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                    required
                  />
                  <FieldDescription className="text-[10.5px] text-muted-foreground/90 dark:text-muted-foreground/70 mt-1.5">
                    We won&apos;t share your email with anyone else.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="password"
                    className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80 mb-1 block"
                  >
                    Password
                  </FieldLabel>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    className="bg-transparent border-border dark:border-border/60 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                    required
                  />
                  <FieldDescription className="text-[10.5px] text-muted-foreground/90 dark:text-muted-foreground/70 mt-1.5">
                    Must be at least 8 characters long.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="confirm-password"
                    className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80 mb-1 block"
                  >
                    Confirm Password
                  </FieldLabel>
                  <Input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    className="bg-transparent border-border dark:border-border/60 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                    required
                  />
                </Field>

                <Field className="pt-4">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="w-full h-12 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors tracking-wide"
                  >
                    {isPending ? "Setting up..." : "Create Account"}
                  </Button>
                  <FieldDescription className="text-center mt-6 text-sm">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="text-primary hover:text-primary/80 transition-colors"
                    >
                      Login
                    </Link>
                  </FieldDescription>
                </Field>
              </FieldGroup>

              {/* Error messages remain attached to the bottom of the form */}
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
