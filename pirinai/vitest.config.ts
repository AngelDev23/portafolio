import { defineConfig } from "vitest/config"
import { resolve } from "node:path"

const root = import.meta.dirname

export default defineConfig({
  resolve: {
    alias: {
      // `import "server-only"` lanza fuera de un RSC; en tests lo neutralizamos.
      "server-only": resolve(root, "test/stubs/empty.ts"),
      "@": root,
    },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "app/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: [
        "lib/funnel.ts",
        "lib/funnel-qualification.ts",
        "lib/stripe-signature.ts",
      ],
      reporter: ["text", "text-summary"],
      // Criterio de la tarea 0.3: ≥80% en los módulos del dinero.
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 80,
      },
    },
  },
})
