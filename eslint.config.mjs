import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import oxlint from "eslint-plugin-oxlint";

const oxlintDisabledRules =
  await oxlint.buildFromConfigFile("./oxlint.config.ts");

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  ...oxlintDisabledRules,
  {
    name: "architecture/server-layer-boundaries",
    files: [
      "src/app/**/*.{ts,tsx,js,jsx}",
      "src/components/**/*.{ts,tsx,js,jsx}",
      "src/providers/**/*.{ts,tsx,js,jsx}",
      "src/hooks/**/*.{ts,tsx,js,jsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/repositories",
                "@/server/repositories/*",
                "**/server/repositories",
                "**/server/repositories/*",
                "**/repositories/*",
              ],
              message:
                "Do not import repositories directly from src/app/ or src/components/. Go through src/server/services/ instead.",
            },
            {
              group: [
                "@/server/db",
                "@/server/db.*",
                "**/server/db",
                "**/server/db.*",
              ],
              message:
                "Do not import src/server/db directly from src/app/ or src/components/. Go through src/server/services/ instead.",
            },
            {
              group: [
                "@/server/env",
                "@/server/env.*",
                "**/server/env",
                "**/server/env.*",
              ],
              message:
                "Do not import src/server/env directly from src/app/ or src/components/. Access server configuration through src/server/services/ instead.",
            },
            {
              group: [
                "@prisma/client",
                "@prisma/client/*",
                "@prisma/adapter-pg",
                "@/server/generated/prisma",
                "@/server/generated/prisma/*",
                "**/server/generated/prisma",
                "**/server/generated/prisma/*",
              ],
              message:
                "Do not import Prisma directly from src/app/ or src/components/. Prisma types and clients must stay inside src/server/repositories/.",
            },
          ],
        },
      ],
    },
  },
  {
    name: "architecture/service-layer-boundaries",
    files: ["src/server/services/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/db",
                "@/server/db.*",
                "**/server/db",
                "**/server/db.*",
                "@prisma/client",
                "@prisma/client/*",
                "@prisma/adapter-pg",
                "@/server/generated/prisma",
                "@/server/generated/prisma/*",
                "**/server/generated/prisma",
                "**/server/generated/prisma/*",
              ],
              message:
                "Do not import db or Prisma directly from src/server/services/. Data access belongs in src/server/repositories/.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/server/generated/**",
  ]),
]);

export default eslintConfig;
