import "dotenv/config";
import { defineConfig } from "prisma/config";

import { getEnv } from "./src/server/env";

const config: Parameters<typeof defineConfig>[0] = {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
};

if (!process.argv.includes("generate")) {
  config.datasource = {
    url: getEnv().DATABASE_URL,
  };
}

export default defineConfig(config);
