"use client";
import { useActionState } from "react";
import { FormField } from "./form-field";
import { Button } from "@/components/ui/button";
import { handlePasswordChange } from "@/app/_lib/auth";

export default function UpdatePassword() {
  const [state, formAction, isPending] = useActionState(
    handlePasswordChange,
    null,
  );

  return (
    <form className="space-y-6 max-w-md" action={formAction}>
      <FormField
        name="current-password"
        label="Current Password"
        type="password"
        placeholder="••••••••"
      />

      <FormField
        name="new-password"
        label="New Password"
        type="password"
        placeholder="••••••••"
      />

      <div className="pt-2">
        <Button
          type="submit"
          variant="secondary"
          disabled={isPending}
          className="h-12 px-8 rounded-lg text-sm font-medium tracking-wide w-full sm:w-auto"
        >
          {isPending ? "Updating..." : "Update Password"}
        </Button>
      </div>

      {state?.error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-left">
          <p className="text-sm font-medium text-destructive">{state.error}</p>
        </div>
      )}
    </form>
  );
}
