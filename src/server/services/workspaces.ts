import "server-only";

import type { Workspace } from "@/lib/types/workspace";
import {
  findDefaultWorkspace,
  findWorkspaceBySlug,
} from "@/server/repositories/workspaces";

export async function getDefaultWorkspace(): Promise<Workspace | null> {
  return findDefaultWorkspace();
}

export async function getWorkspaceBySlug(
  slug: string,
): Promise<Workspace | null> {
  return findWorkspaceBySlug(slug);
}
