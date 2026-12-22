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
    ".next-pro/**", // PAY-23: the same with passes on sale
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Third-party Claude Code skills, reviewed but not our code.
    ".claude/**",
    ".taste-skill/**",
  ]),
]);

export default eslintConfig;
