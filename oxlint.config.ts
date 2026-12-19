import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/server/generated/**",
  ],
  overrides: [
    {
      files: ["prisma/seed.ts"],
      rules: {
        "no-console": "off",
      },
    },
  ],
});
