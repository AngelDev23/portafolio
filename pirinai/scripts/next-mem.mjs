// Cross-platform launcher for Next.js with a raised V8 heap.
// Replaces the Unix-only inline env prefix in package.json scripts
// (NODE_OPTIONS=... next dev), which breaks on Windows cmd/PowerShell.
//
// Usage: node scripts/next-mem.mjs <dev|build|start> [...args]
import { spawn } from "node:child_process"

const args = process.argv.slice(2)
const env = { ...process.env }

// Raise the heap for the next process (append, don't clobber existing flags).
env.NODE_OPTIONS = [env.NODE_OPTIONS, "--max-old-space-size=12288"]
  .filter(Boolean)
  .join(" ")

// Dev-only: Next's own dev memory ceiling.
if (args[0] === "dev" && !env.NEXT_DEV_MEMORY_LIMIT_MB) {
  env.NEXT_DEV_MEMORY_LIMIT_MB = "10240"
}

// shell:true lets Windows resolve the `next` binary from node_modules/.bin.
const child = spawn("next", args, { stdio: "inherit", env, shell: true })
child.on("exit", (code) => process.exit(code ?? 0))
child.on("error", (err) => {
  console.error(err)
  process.exit(1)
})
