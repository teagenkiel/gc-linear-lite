import type { ReactNode } from "react";

interface UserAvatarProps {
  name: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }

  const first = parts.at(0)?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function UserAvatar({ name }: UserAvatarProps): ReactNode {
  return (
    <span
      aria-hidden="true"
      className="bg-accent-soft text-label-sm text-accent-ink inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
    >
      {getInitials(name)}
    </span>
  );
}
