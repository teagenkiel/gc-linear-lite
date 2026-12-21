"use client";

import Image from "next/image";
import type React from "react";
import { useState } from "react";

import { cn } from "@/lib/utils";

type UserAvatarSize = "xs" | "sm" | "md";

type UserAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  size?: UserAvatarSize;
  className?: string;
};

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-6 w-6 text-label-xs leading-none",
  sm: "h-7 w-7 text-label-sm leading-none",
  md: "h-8 w-8 text-label-sm leading-none",
};

const SIZE_PX: Record<UserAvatarSize, number> = {
  xs: 24,
  sm: 28,
  md: 32,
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
  avatarUrl = null,
  size = "md",
  className,
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl) && failedUrl !== avatarUrl;
  const pixelSize = SIZE_PX[size];

  return (
    <span
      aria-hidden="true"
      title={name}
      className={cn(
        "bg-accent-soft text-accent-ink relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {showImage && avatarUrl ? (
        <Image
          src={avatarUrl}
          alt=""
          width={pixelSize}
          height={pixelSize}
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
};
