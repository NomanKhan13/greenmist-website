"use client";
import { useActionState, useState } from "react";
import { FormField } from "./form-field";
import { Button } from "@/components/ui/button";
import { handlePasswordChange } from "@/app/_lib/auth";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

function PasswordToggle({
  shown,
  onToggle,
  label,
}: {
  shown: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={shown}
      className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer p-1"
    >
      <HugeiconsIcon
        icon={shown ? ViewOffSlashIcon : ViewIcon}
        size={18}
        strokeWidth={1.5}
      />
    </button>
  );
}

export default function UpdatePassword() {
  const [state, formAction, isPending] = useActionState(
    handlePasswordChange,
    null,
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const canSubmit =
    !isPending &&
    currentPassword.trim().length > 0 &&
    newPassword.trim().length > 0 &&
    confirmPassword.trim().length > 0;

  return (
    <form className="space-y-5 max-w-md" action={formAction}>
      {state?.error && (
        <div className="p-3.5 bg-destructive/10 border border-destructive/20 rounded-xl text-left">
          <p className="text-sm font-medium text-destructive">{state.error}</p>
        </div>
      )}

      <FormField
        name="current-password"
        label="Current Password"
        type={showCurrent ? "text" : "password"}
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        placeholder="Enter current password"
        inputRight={
          <PasswordToggle
            shown={showCurrent}
            onToggle={() => setShowCurrent((prev) => !prev)}
            label={showCurrent ? "Hide current password" : "Show current password"}
          />
        }
      />

      <FormField
        name="new-password"
        label="New Password"
        type={showNew ? "text" : "password"}
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="Create a new password"
        hint="Must be at least 8 characters long."
        inputRight={
          <PasswordToggle
            shown={showNew}
            onToggle={() => setShowNew((prev) => !prev)}
            label={showNew ? "Hide new password" : "Show new password"}
          />
        }
      />

      <FormField
        name="confirm-new-password"
        label="Confirm New Password"
        type={showConfirm ? "text" : "password"}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Re-enter new password"
        inputRight={
          <PasswordToggle
            shown={showConfirm}
            onToggle={() => setShowConfirm((prev) => !prev)}
            label={
              showConfirm
                ? "Hide confirm new password"
                : "Show confirm new password"
            }
          />
        }
      />

      <div className="pt-2">
        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 px-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] text-sm font-medium tracking-wide transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </form>
  );
}
