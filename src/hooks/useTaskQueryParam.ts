"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

const TASK_QUERY_PARAM = "task";

export function useTaskQueryParam() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const taskIdentifier = searchParams.get(TASK_QUERY_PARAM);

  const setTaskIdentifier = useCallback(
    (identifier: string | null) => {
      const nextParams = new URLSearchParams(searchParams.toString());

      if (identifier) {
        nextParams.set(TASK_QUERY_PARAM, identifier);
      } else {
        nextParams.delete(TASK_QUERY_PARAM);
      }

      const queryString = nextParams.toString();
      const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(nextUrl, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return {
    taskIdentifier,
    setTaskIdentifier,
  };
}
