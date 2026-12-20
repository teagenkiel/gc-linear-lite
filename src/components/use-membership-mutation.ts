"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { joinTeamAction, leaveTeamAction } from "@/app/actions/memberships";

export interface MembershipMutationInput {
  teamId: string;
  action: "join" | "leave";
}

export function useMembershipMutation() {
  const router = useRouter();

  return useMutation({
    mutationFn: async ({ teamId, action }: MembershipMutationInput) => {
      const result =
        action === "join"
          ? await joinTeamAction(teamId)
          : await leaveTeamAction(teamId);

      if (!result.ok) {
        throw new Error(result.error);
      }

      return result;
    },
    onSuccess: () => {
      router.refresh();
    },
  });
}
