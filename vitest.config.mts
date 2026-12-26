import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    // The first test in a file that reads content pays a one-time load and validation of the whole content tree:
    // about 2.5 s on a laptop, over 20 s on a busy CI runner by 26 Dec (one timeout on PR 324). 40 s leaves room as the content grows.
    testTimeout: 40_000,
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    coverage: { provider: "v8", include: ["src/lib/**"] },
  },
});
