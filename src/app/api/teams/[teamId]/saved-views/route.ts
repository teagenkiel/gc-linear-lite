import { NextResponse } from "next/server";

import { getCurrentUser } from "@/server/services/auth";
import { listSavedViews } from "@/server/services/saved-views";

export const dynamic = "force-dynamic";

type TeamSavedViewsRouteContext = {
  params: Promise<{
    teamId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: TeamSavedViewsRouteContext,
): Promise<NextResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { teamId } = await context.params;
  const savedViews = await listSavedViews(currentUser.id, teamId);

  if (savedViews === null) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  return NextResponse.json({ savedViews }, { status: 200 });
}
