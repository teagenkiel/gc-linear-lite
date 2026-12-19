import { z } from "zod";

// Note: Intentionally does not `import "server-only"` because this module is also
// loaded by `prisma.config.ts` and `prisma/seed.ts` under plain Node (outside
// Next.js's `react-server` export condition). ESLint boundary rules block
// `src/app/` and `src/components/` from importing `@/server/env`, and the runtime
// check below guards against accidental browser evaluation.
if (typeof window !== "undefined") {
  throw new Error("src/server/env.ts must only be used on the server.");
}

const envSchema = z.object({
  DATABASE_URL: z.url({
    error: "DATABASE_URL must be a valid PostgreSQL connection URL",
  }),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

export function getEnv(): Env {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const formatted = z.prettifyError(parsed.error);
    throw new Error(`Invalid environment variables:\n${formatted}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
