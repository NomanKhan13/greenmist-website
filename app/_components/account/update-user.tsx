"use client";
import React, { useActionState } from "react";
import { FormField } from "./form-field";
import { Button } from "@/components/ui/button";
import { handleUpdate } from "@/app/_lib/auth";

export default function UpdateUser({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const [state, formAction, isPending] = useActionState(handleUpdate, null);

  return (
    <form className="space-y-8" action={formAction}>
      {state?.error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-left">
          <p className="text-sm font-medium text-destructive">{state.error}</p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          name="fullName"
          label="Full Name"
          type="text"
          defaultValue={fullName}
          placeholder="John Doe"
        />

        <FormField
          name="email"
          label="Email Address"
          type="email"
          defaultValue={email}
          placeholder="john@example.com"
        />
      </div>

      {/* Premium button styling */}
      <Button
        variant="secondary"
        type="submit"
        disabled={isPending}
        className="h-10 bg-foreground/20 dark:bg-secondary hover:brightness-90 px-8 rounded-lg text-sm font-medium tracking-wide transition-colors cursor-pointer"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
