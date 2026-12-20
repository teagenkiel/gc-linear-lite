import { NextResponse } from "next/server";

import { getCurrentUser } from "@/server/services/auth";
import { listTasks } from "@/server/services/tasks";

export const dynamic = "force-dynamic";

type TeamTasksRouteContext = {
  params: Promise<{
    teamId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: TeamTasksRouteContext,
): Promise<NextResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { teamId } = await context.params;
  const tasks = await listTasks(teamId);

  if (tasks === null) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  return NextResponse.json({ tasks }, { status: 200 });
}
