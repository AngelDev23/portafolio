import { NextResponse, type NextRequest } from "next/server"
import { put } from "@vercel/blob"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { guardAgent, bearerOk, constantTimeEqual } from "@/lib/agent-auth"
import { randomUUID } from "node:crypto"

/**
 * Subida a Vercel Blob para assets del funnel (PDFs, templates, etc.).
 *
 * DOS MODOS (como /api/agent/tool-placeholders/upload):
 *
 * ── Modo A: client-upload (JSON, recomendado, hasta 50 MB) ─────────────
 *   POST con Content-Type: application/json, body = HandleUploadBody.
 *   Auth: Bearer FUNNEL_AGENT_SECRET en header, o clientPayload JSON
 *   con `{ secret: FUNNEL_AGENT_SECRET }`. El upload va DIRECTO a Blob
 *   (no pasa por esta función → evita el límite 4.5 MB).
 *
 * ── Modo B: multipart legacy (< 4 MB) ──────────────────────────────────
 *   POST multipart/form-data con `file` (+ opcional `slug` para naming).
 *   Bearer obligatorio.
 *
 * Path prefix obligatorio: `funnel/<slug>/...` para aislar de otros assets.
 */

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const ALLOWED_MIMES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "application/zip",
  "application/octet-stream", // templates raros (ej. ComfyUI .json/.workflow)
  "application/json",
] as const

const MAX_CLIENT_BYTES = 50 * 1024 * 1024 // 50 MB
const MAX_MULTIPART_BYTES = 4 * 1024 * 1024 // 4 MB
const PATH_PREFIX_RE = /^funnel\/[a-z0-9-]{2,64}\//

export async function POST(request: NextRequest): Promise<NextResponse> {
  const contentType = request.headers.get("content-type") ?? ""

  // ── Modo A: client-upload (token exchange) ────────────────────────────
  if (contentType.includes("application/json")) {
    let body: HandleUploadBody
    try {
      body = (await request.json()) as HandleUploadBody
    } catch {
      return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 })
    }

    const headerOk = bearerOk(request, "FUNNEL_AGENT_SECRET")

    try {
      const jsonResponse = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          let ok = headerOk
          if (!ok && clientPayload) {
            try {
              const parsed = JSON.parse(clientPayload) as { secret?: string }
              const expected = process.env.FUNNEL_AGENT_SECRET
              ok =
                typeof parsed.secret === "string" &&
                (expected?.length ?? 0) >= 32 &&
                constantTimeEqual(parsed.secret, expected as string)
            } catch {
              /* ignore */
            }
          }
          if (!ok) throw new Error("Unauthorized: Bearer o clientPayload.secret inválido")

          if (!PATH_PREFIX_RE.test(pathname)) {
            throw new Error(`Pathname debe matchear "${PATH_PREFIX_RE.source}"`)
          }

          return {
            allowedContentTypes: [...ALLOWED_MIMES],
            maximumSizeInBytes: MAX_CLIENT_BYTES,
            tokenPayload: JSON.stringify({ kind: "funnel-asset" }),
          }
        },
        onUploadCompleted: async ({ blob }) => {
          console.log(`[agent/blob/upload] client pathname=${blob.pathname}`)
        },
      })
      return NextResponse.json(jsonResponse)
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Error generando token" },
        { status: 400 },
      )
    }
  }

  // ── Modo B: multipart (< 4 MB) ────────────────────────────────────────
  const guard = guardAgent(request, "FUNNEL_AGENT_SECRET")
  if (guard) return guard

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "Body inválido: multipart/form-data con 'file' y 'slug', o JSON para client-upload" },
      { status: 400 },
    )
  }

  const file = formData.get("file")
  const slugVal = formData.get("slug")
  const slug = typeof slugVal === "string" ? slugVal.trim() : ""

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Campo 'file' requerido" }, { status: 400 })
  }
  if (!/^[a-z0-9-]{2,64}$/.test(slug)) {
    return NextResponse.json({ error: "Campo 'slug' requerido (a-z 0-9 -, 2..64)" }, { status: 400 })
  }
  if (file.size > MAX_MULTIPART_BYTES) {
    return NextResponse.json(
      {
        error: "Archivo > 4 MB. Usa el flujo client-upload (Content-Type application/json) para archivos grandes.",
        code: "USE_CLIENT_UPLOAD",
      },
      { status: 413 },
    )
  }
  if (!ALLOWED_MIMES.includes(file.type as (typeof ALLOWED_MIMES)[number])) {
    return NextResponse.json(
      { error: `MIME no permitido. Aceptados: ${ALLOWED_MIMES.join(", ")}` },
      { status: 400 },
    )
  }

  const safeName =
    file.name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "asset"

  // Opcional: `stable_name` → pathname determinista + overwrite, para que
  // re-subir el MISMO asset (ej. lead-magnet.pdf actualizado) mantenga la URL
  // ya guardada en lead_magnet.asset_url / tripwire.deliverable_url. Sin él,
  // comportamiento legacy con UUID (URL nueva cada vez).
  const stableNameVal = formData.get("stable_name")
  const stableName =
    typeof stableNameVal === "string"
      ? stableNameVal.trim().replace(/[^a-z0-9._-]/gi, "-").replace(/^-+|-+$/g, "").slice(0, 80)
      : ""
  const pathname = stableName
    ? `funnel/${slug}/${stableName}`
    : `funnel/${slug}/${randomUUID()}-${safeName}`

  try {
    const blob = await put(pathname, file, {
      access: "public",
      contentType: file.type,
      allowOverwrite: Boolean(stableName),
    })
    console.log(`[agent/blob/upload] multipart pathname=${blob.pathname} size=${file.size}`)
    return NextResponse.json({ url: blob.url, pathname: blob.pathname })
  } catch (e) {
    console.error("[agent/blob/upload] error:", e)
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error subiendo a Blob" },
      { status: 500 },
    )
  }
}
