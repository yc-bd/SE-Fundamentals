import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["scripts/**/*.check.ts"], maxConcurrency: 6 },
});
