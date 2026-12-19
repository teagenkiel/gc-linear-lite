import { NextResponse } from "next/server";

import { getHealthStatus } from "@/server/services/health";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const health = await getHealthStatus();
  const statusCode = health.status === "ok" ? 200 : 503;

  return NextResponse.json(health, { status: statusCode });
}
