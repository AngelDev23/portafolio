const pad = (n: number) => String(n).padStart(2, "0")

function formatBuildDate(iso: string | undefined): string {
  if (!iso) return "local"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "local"
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

export function VersionBadge() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev"
  const date = formatBuildDate(process.env.NEXT_PUBLIC_BUILD_TIME)

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-2 right-3 z-50 select-none font-mono text-[10px] leading-none text-white/15"
    >
      {sha} · {date}
    </div>
  )
}
