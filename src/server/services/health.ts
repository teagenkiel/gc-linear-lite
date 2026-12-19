import "server-only";

import { checkDatabaseHealth } from "@/server/repositories/health";

export interface HealthStatus {
  status: "ok" | "degraded";
  database: "connected" | "disconnected";
  timestamp: string;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const { connected } = await checkDatabaseHealth();

  return {
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  };
}
