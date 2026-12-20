import type React from "react";

import { cn } from "@/lib/utils";

type UserAvatarSize = "xs" | "sm" | "md";

type UserAvatarProps = {
  name: string;
  size?: UserAvatarSize;
  className?: string;
};

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-5 w-5 text-caption font-semibold leading-none",
  sm: "h-6 w-6 text-label-sm leading-none",
  md: "h-7 w-7 text-label-sm leading-none",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }

  const first = parts.at(0)?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  size = "md",
  className,
}) => {
  return (
    <span
      aria-hidden="true"
      title={name}
      className={cn(
        "bg-accent-soft text-accent-ink inline-flex shrink-0 items-center justify-center rounded-full",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
};
