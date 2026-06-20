import { type NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { timingSafeEqual, randomUUID } from "node:crypto"

/**
 * Endpoint server-to-server para que el agente del dashboard P6 suba
 * media de tool_presets (placeholders de steps, hero reels, ejemplos de
 * inputs) a Vercel Blob.
 *
 * DOS MODOS:
 *
 * ── Modo A: client-upload (RECOMENDADO, sin límite de tamaño) ──────────
 * Para archivos > 4 MB (heroes de vídeo, etc). El agente hace el token
 * exchange: POST con body JSON `{ type: 'blob.generate-client-token',
 * payload: { pathname, clientPayload, ... } }`, recibe un token efímero,
 * y sube el archivo DIRECTO a Blob. **No pasa por esta función → se
 * salta el límite de 4.5 MB de Vercel Functions** (hasta 50 MB aquí).
 *
 * Auth (en onBeforeGenerateToken):
 *   - Header `Authorization: Bearer ${TOOLS_AGENT_SECRET}`, o
 *   - clientPayload = JSON.stringify({ secret: TOOLS_AGENT_SECRET })
 *     (para clientes que no pueden setear headers, p.ej. el SDK upload()).
 *
 * ── Modo B: multipart legacy (solo < 4 MB) ─────────────────────────────
 * multipart/form-data con `file` + Bearer header. Sube server-side con
 * put(). Capado a 4 MB por el límite de la función. Para imágenes
 * pequeñas (placeholders de imagen). Para vídeo/heroes usar Modo A.
 *
 * Discriminación: Content-Type del request.
 *   application/json → Modo A.  multipart/form-data → Modo B.
 */

const ALLOWED_MIMES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const

/** Extensión canónica por MIME. Crítico: el blob debe llevar extensión para
 * que el render sepa si es <video> o <img> sin tener que sondear el
 * Content-Type (los blobs sin extensión rompían los vídeos en Chrome/FF). */
const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
}

const MAX_CLIENT_BYTES = 50 * 1024 * 1024 // 50 MB — client-upload directo a Blob
const MAX_MULTIPART_BYTES = 4 * 1024 * 1024 // 4 MB — bajo el límite 4.5MB de la función
const PATH_PREFIX = "tools/"

function secretOk(provided: string | null | undefined): boolean {
  if (!provided) return false
  const expected = process.env.TOOLS_AGENT_SECRET
  if (!expected || expected.length < 32) return false
  if (provided.length !== expected.length) return false
  try {
    return timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
  } catch {
    return false
  }
}

function bearerSecret(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null
  return authHeader.slice("Bearer ".length).trim()
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const contentType = request.headers.get("content-type") ?? ""

  // ─── Modo A: client-upload (token exchange, sin límite de función) ────
  if (contentType.includes("application/json")) {
    let body: HandleUploadBody
    try {
      body = (await request.json()) as HandleUploadBody
    } catch {
      return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 })
    }

    const headerSecret = bearerSecret(request.headers.get("authorization"))

    try {
      const jsonResponse = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          // Auth: Bearer header o secret en clientPayload.
          let ok = secretOk(headerSecret)
          if (!ok && clientPayload) {
            try {
              const parsed = JSON.parse(clientPayload) as { secret?: string }
              ok = secretOk(parsed.secret)
            } catch {
              /* clientPayload no-JSON */
            }
          }
          if (!ok) throw new Error("Unauthorized: Bearer o clientPayload.secret inválido")

          if (!pathname.startsWith(PATH_PREFIX)) {
            throw new Error(`Pathname debe empezar por "${PATH_PREFIX}"`)
          }

          return {
            allowedContentTypes: [...ALLOWED_MIMES],
            maximumSizeInBytes: MAX_CLIENT_BYTES,
            tokenPayload: JSON.stringify({ kind: "tool-media" }),
          }
        },
        onUploadCompleted: async ({ blob }) => {
          // El agente recibe la URL del upload() y la persiste él mismo en
          // tool_presets. Aquí solo log.
          console.log(`[tool-placeholders] client-upload completed pathname=${blob.pathname}`)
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

  // ─── Modo B: multipart legacy (< 4 MB) ────────────────────────────────
  if (!secretOk(bearerSecret(request.headers.get("authorization")))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "Body inválido: multipart/form-data con campo 'file', o JSON para client-upload" },
      { status: 400 },
    )
  }

  const file = formData.get("file")
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Campo 'file' requerido" }, { status: 400 })
  }
  if (file.size > MAX_MULTIPART_BYTES) {
    return NextResponse.json(
      {
        error: `Archivo > 4 MB. El upload multipart está capado por el límite de 4.5 MB de Vercel Functions. Usa el flujo client-upload (Modo A, body JSON) para archivos grandes — ver SKILL §5.3.`,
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

  const rawName =
    typeof formData.get("slug") === "string"
      ? (formData.get("slug") as string)
      : file.name
  const safeName =
    rawName.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) ||
    "placeholder"
  // Garantiza extensión acorde al MIME — si el slug no la trae, la añadimos.
  const ext = MIME_EXT[file.type]
  const hasExt = ext ? new RegExp(`\\.${ext}$`, "i").test(safeName) : false
  const finalName = ext && !hasExt ? `${safeName}.${ext}` : safeName
  const pathname = `tools/placeholders/${randomUUID()}-${finalName}`

  try {
    const blob = await put(pathname, file, { access: "public", contentType: file.type })
    console.log(`[tool-placeholders] multipart uploaded pathname=${blob.pathname} size=${file.size}`)
    return NextResponse.json({ url: blob.url, pathname: blob.pathname })
  } catch (e) {
    console.error("[tool-placeholders] multipart error:", e)
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error subiendo a Blob" },
      { status: 500 },
    )
  }
}
