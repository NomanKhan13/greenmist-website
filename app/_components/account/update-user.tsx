"use client";
import React, { useActionState, useState } from "react";
import { FormField } from "./form-field";
import { Button } from "@/components/ui/button";
import { handleUpdate } from "@/app/_lib/auth";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function UpdateUser({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const [state, formAction, isPending] = useActionState(handleUpdate, null);
  const [nameValue, setNameValue] = useState(fullName);

  const isDirty = nameValue.trim().length > 0 && nameValue.trim() !== fullName.trim();

  return (
    <form className="space-y-6" action={formAction}>
      {state?.error && (
        <div className="p-3.5 bg-destructive/10 border border-destructive/20 rounded-xl text-left">
          <p className="text-sm font-medium text-destructive">{state.error}</p>
        </div>
      )}
      {state?.success && state.message && (
        <div className="p-3.5 bg-primary/10 border border-primary/25 rounded-xl text-left">
          <p className="text-sm font-medium text-foreground">{state.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          name="fullName"
          label="Full Name"
          type="text"
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          placeholder="Your full name"
        />

        <FormField
          name="email"
          label="Email Address"
          type="email"
          defaultValue={email}
          readOnly
          placeholder="you@example.com"
          labelRight={
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-primary">
              <HugeiconsIcon
                icon={CheckmarkCircle02Icon}
                size={12}
                strokeWidth={2}
              />
              Verified
            </span>
          }
          hint="Managed by your sign-in account."
        />
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          disabled={isPending || !isDirty}
          className="h-11 px-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] text-sm font-medium tracking-wide transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
