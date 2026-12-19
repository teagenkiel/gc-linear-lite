import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { getEnv } from "@/server/env";
import { PrismaClient } from "@/server/generated/prisma/client";

declare global {
  var __prisma: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
  const { DATABASE_URL } = getEnv();
  const adapter = new PrismaPg({ connectionString: DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const db: PrismaClient = globalThis.__prisma ?? createPrismaClient();

if (getEnv().NODE_ENV !== "production") {
  globalThis.__prisma = db;
}
