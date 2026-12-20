import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/server/services/auth";
import { getDefaultWorkspace } from "@/server/services/workspaces";

export const dynamic = "force-dynamic";

export default async function HomePage(): Promise<never> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/sign-in");
  }

  const workspace = await getDefaultWorkspace();
  if (!workspace) {
    notFound();
  }

  redirect(`/w/${workspace.slug}`);
}
