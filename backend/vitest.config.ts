import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.{test,spec}.ts"],
    // The config module requires DATABASE_URL at import time. Unit tests
    // never open a connection, so CI (which has no .env) gets a placeholder.
    env: {
      DATABASE_URL: process.env.DATABASE_URL ?? "postgres://localhost:5432/scaliify_test",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
