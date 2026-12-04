import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-app/**", // APP-0: the signed-in test build
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Reels studio: its own Remotion project with its own lint (marketing/reels/studio).
    "marketing/**",
    // Third-party Claude Code skills, reviewed but not our code.
    ".claude/**",
    ".taste-skill/**",
  ]),
]);

export default eslintConfig;
