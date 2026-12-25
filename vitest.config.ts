import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Slow cross-checks (native python) live in scripts/*.check.ts: `npm run verify:algo`.
    include: ["src/**/*.test.ts"],
  },
});
