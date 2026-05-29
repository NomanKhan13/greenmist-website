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
import Link from "next/link";
import { handleLogin } from "@/app/_lib/auth";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const searchParams = useSearchParams();
  const message = searchParams.get("message") || null;
  const [state, formAction, isPending] = useActionState(handleLogin, null);

  return (
    <div className={cn("relative flex flex-col gap-6", className)} {...props}>
      <Card className="bg-transparent border-0 shadow-none ring-0">
        <CardHeader className="px-0 pt-0 text-center">
          <CardTitle className="font-serif text-3xl tracking-wide">
            Login to your account
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            Enter your email below to access your retreats.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 py-4">
          <form action={formAction}>
            <FieldGroup className="space-y-3">
              <Field>
                <FieldLabel
                  className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80 mb-1 block"
                  htmlFor="email"
                >
                  Email
                </FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  className="bg-transparent border-border dark:border-border/50 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                />
              </Field>
              <Field>
                <div className="flex items-center justify-between mb-1">
                  <FieldLabel
                    className="text-xs uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/80"
                    htmlFor="password"
                  >
                    Password
                  </FieldLabel>
                  <a
                    href="#"
                    className="text-xs text-muted-foreground underline-offset-4 hover:text-primary transition-colors"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="bg-transparent border-border dark:border-border/50 h-12 rounded-md focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all duration-300"
                />
              </Field>
              <Field className="pt-4">
                <Button
                  disabled={isPending}
                  type="submit"
                  className="w-full h-12 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors tracking-wide"
                >
                  {isPending ? "Authenticating..." : "Login"}
                </Button>
                <FieldDescription className="text-center mt-6 text-sm">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="text-primary hover:text-primary/80 transition-colors"
                  >
                    Register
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
            {!state?.error && message && (
              <div className="mt-6 p-3 border border-border rounded-md text-center">
                <p className="text-sm font-medium text-foreground">{message}</p>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
