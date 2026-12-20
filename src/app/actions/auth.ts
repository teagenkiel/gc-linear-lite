"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { signInAsUser, signOutCurrentUser } from "@/server/services/auth";

export interface SignInActionState {
  error: string | null;
}

const signInSchema = z.object({
  userId: z.string().trim().min(1, "Select a user to sign in."),
});

export async function signInAsAction(
  _previousState: SignInActionState,
  formData: FormData,
): Promise<SignInActionState> {
  const parsed = signInSchema.safeParse({
    userId: formData.get("userId"),
  });

  if (!parsed.success) {
    return { error: "Select a user to sign in." };
  }

  const user = await signInAsUser(parsed.data.userId);
  if (!user) {
    return {
      error:
        "That user is no longer available. Refresh the page and try again.",
    };
  }

  redirect("/");
}

export async function signOutAction(): Promise<never> {
  await signOutCurrentUser();
  redirect("/sign-in");
}
