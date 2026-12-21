"use client";

import { ArrowRight } from "lucide-react";
import type React from "react";
import { useActionState } from "react";

import type { SignInActionState } from "@/app/actions/auth";
import { signInAsAction } from "@/app/actions/auth";
import { UserAvatar } from "@/components/primitives/UserAvatar";
import type { User } from "@/lib/types/user";

type SignInPickerProps = {
  users: ReadonlyArray<User>;
};

const INITIAL_STATE: SignInActionState = {
  error: null,
};

export const SignInPicker: React.FC<SignInPickerProps> = ({ users }) => {
  const [state, formAction, isPending] = useActionState(
    signInAsAction,
    INITIAL_STATE,
  );

  if (users.length === 0) {
    return (
      <div
        role="status"
        className="border-border bg-surface-muted p-lg text-body-md text-text-secondary rounded-md border"
      >
        No users are available yet. Run{" "}
        <code className="text-mono-sm text-on-surface font-mono">
          pnpm db:seed
        </code>{" "}
        to seed the workspace.
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-md">
      {state.error ? (
        <div
          role="alert"
          className="bg-error-surface px-md py-sm text-body-md text-error-ink rounded-md"
        >
          {state.error}
        </div>
      ) : null}

      <ul role="list" className="space-y-sm">
        {users.map((user) => (
          <li key={user.id}>
            <button
              type="submit"
              name="userId"
              value={user.id}
              disabled={isPending}
              className="border-border-control bg-surface px-md py-sm text-label-md text-on-surface hover:bg-surface-muted disabled:bg-surface-muted disabled:text-text-disabled flex w-full items-center justify-between rounded-md border text-left transition-colors duration-150 ease-out disabled:cursor-not-allowed"
            >
              <span className="gap-sm flex min-w-0 items-center">
                <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
                <span className="truncate">{user.name}</span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="text-text-secondary h-4 w-4 shrink-0"
              />
            </button>
          </li>
        ))}
      </ul>
    </form>
  );
};
