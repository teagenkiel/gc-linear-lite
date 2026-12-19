import "server-only";

import { db } from "@/server/db";

export interface DatabaseHealth {
  connected: boolean;
}

function toDatabaseHealth(connected: boolean): DatabaseHealth {
  return { connected };
}

export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  try {
    await db.$queryRaw`SELECT 1`;
    return toDatabaseHealth(true);
  } catch {
    return toDatabaseHealth(false);
  }
}
