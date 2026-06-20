import Link from "next/link"
import { Image as ImageIcon, Lock, Sparkles, Wand2 } from "lucide-react"
import type { ToolPreset } from "@/lib/tools/types"

/**
 * Card vertical 9:16 estilo Higgsfield para el grid de una tool.
 * Sin hooks → se usa tanto en server (primera tanda SSR) como dentro
 * del grid cliente con autoload.
 */
export function PresetCard({
  preset,
  toolSlug,
  isAdmin,
}: {
  preset: ToolPreset
  toolSlug: string
  isAdmin: boolean
}) {
  const isGenerate = preset.mode === "generate"
  const isImage = preset.output_type === "image"

  return (
    <Link
      href={`/tools/${toolSlug}/${preset.slug}`}
      className="group relative block aspect-[9/16] overflow-hidden rounded-xl border border-white/10 bg-foreground/[0.025] transition-all duration-300 hover:border-white/25 hover:shadow-2xl hover:shadow-primary/10"
    >
      {/* Media — prioridad: hero_video_url (v1.3 sizzle reel del experto)
          → example_video_url (legacy) → example_image_url → thumbnail. */}
      {preset.hero_video_url ? (
        <video
          src={preset.hero_video_url}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : preset.example_video_url && !isImage ? (
        <video
          src={preset.example_video_url}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : preset.example_image_url || preset.thumbnail_url ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={(preset.example_image_url ?? preset.thumbnail_url) as string}
          alt={preset.name}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.6 0.18 230 / 0.35), oklch(0.5 0.2 280 / 0.20) 60%, oklch(0.3 0.05 250 / 0.5))",
          }}
        >
          {isImage ? (
            <ImageIcon className="size-10 text-white/40" />
          ) : (
            <Wand2 className="size-10 text-white/40" />
          )}
        </div>
      )}

      {/* Gradient overlay for text legibility */}
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-black/60 to-transparent opacity-80" />

      {/* Top-left badges */}
      <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
        {isGenerate ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-md">
            <Wand2 className="size-2.5" />
            Generar
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-md">
            <Lock className="size-2.5" />
            Prompt
          </span>
        )}
        {isImage && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-100 backdrop-blur-md">
            <ImageIcon className="size-2.5" />
            Foto
          </span>
        )}
      </div>

      {/* Top-right: credits or admin */}
      {isGenerate && (
        <div className="absolute right-2.5 top-2.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[9px] font-mono text-white/85 backdrop-blur-md">
            <Sparkles className="size-2.5 text-sky-300" />
            {preset.credit_cost}
          </span>
        </div>
      )}
      {!isGenerate && isAdmin && preset.status !== "live" && (
        <div className="absolute right-2.5 top-2.5">
          <span className="inline-flex items-center rounded-full border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-sky-100 backdrop-blur-md">
            {preset.status}
          </span>
        </div>
      )}

      {/* Bottom: name + meta */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <h3 className="text-balance text-[13px] font-bold uppercase leading-tight tracking-wider text-white drop-shadow-lg sm:text-sm">
          {preset.name}
        </h3>
        <div className="mt-1.5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-wider text-white/65">
          {!isImage && <span>{preset.duration_seconds}s</span>}
          {!isImage && <span>·</span>}
          <span>{preset.aspect_ratio}</span>
          {preset.external_tool_hint && (
            <>
              <span>·</span>
              <span>{preset.external_tool_hint}</span>
            </>
          )}
        </div>
      </div>

      {/* Hover ring */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-0 ring-primary/0 transition-all duration-300 group-hover:ring-1 group-hover:ring-primary/40" />
    </Link>
  )
}
