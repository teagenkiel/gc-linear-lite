"use client";

import { UserMinus, UserPlus } from "lucide-react";
import type { ReactNode } from "react";

import { useMembershipMutation } from "@/components/use-membership-mutation";

interface TeamMembershipButtonProps {
  teamId: string;
  teamName: string;
  isMember: boolean;
}

export function TeamMembershipButton({
  teamId,
  teamName,
  isMember,
}: TeamMembershipButtonProps): ReactNode {
  const mutation = useMembershipMutation();

  function handleClick(): void {
    mutation.mutate({
      teamId,
      action: isMember ? "leave" : "join",
    });
  }

  const buttonLabel = isMember
    ? mutation.isPending
      ? "Leaving…"
      : "Leave"
    : mutation.isPending
      ? "Joining…"
      : "Join";

  return (
    <div className="gap-xs flex flex-col items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={mutation.isPending}
        aria-label={isMember ? `Leave ${teamName}` : `Join ${teamName}`}
        className={
          isMember
            ? "gap-sm border-border-control bg-surface px-md text-label-md text-on-surface hover:bg-surface-muted disabled:bg-surface-muted disabled:text-text-disabled inline-flex h-9 items-center rounded-md border transition-colors duration-150 ease-out disabled:cursor-not-allowed"
            : "gap-sm bg-primary px-md text-label-md text-on-primary hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-muted disabled:text-text-disabled inline-flex h-9 items-center rounded-md transition-colors duration-150 ease-out disabled:cursor-not-allowed"
        }
      >
        {isMember ? (
          <UserMinus aria-hidden="true" className="h-4 w-4 shrink-0" />
        ) : (
          <UserPlus aria-hidden="true" className="h-4 w-4 shrink-0" />
        )}
        <span>{buttonLabel}</span>
      </button>

      {mutation.error ? (
        <p role="alert" className="text-caption text-error-ink">
          {mutation.error.message}
        </p>
      ) : null}
    </div>
  );
}
