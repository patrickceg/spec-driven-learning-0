import { defineConfig } from "vitest/config";

export default defineConfig({
  // Unit tests: pure game logic only — no DOM/GPU (plan.md Structure Decision)
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
