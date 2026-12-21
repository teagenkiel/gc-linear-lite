"use server";

import type { CreateSavedViewInput } from "@/lib/schemas/saved-view";
import { getCurrentUser } from "@/server/services/auth";
import type {
  CreateSavedViewResult,
  DeleteSavedViewResult,
} from "@/server/services/saved-views";
import {
  createSavedView,
  deleteSavedView,
} from "@/server/services/saved-views";

export async function createSavedViewAction(
  teamId: string,
  input: CreateSavedViewInput,
): Promise<CreateSavedViewResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to save a view." };
  }

  return createSavedView(currentUser.id, teamId, input);
}

export async function deleteSavedViewAction(
  viewId: string,
): Promise<DeleteSavedViewResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { ok: false, error: "Sign in to delete a view." };
  }

  return deleteSavedView(currentUser.id, viewId);
}
