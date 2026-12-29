import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "wasp/client/operations": path.resolve(__dirname, "./src/preview/operations.ts"),
      "wasp/client/auth": path.resolve(__dirname, "./src/preview/auth.ts"),
    },
  },
});
