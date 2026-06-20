import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { put } from "@vercel/blob"
import { NextResponse, type NextRequest } from "next/server"
import { timingSafeEqual, randomUUID } from "node:crypto"
import { isAdmin } from "@/lib/academy-admin"
import { createClient } from "@/lib/supabase/server"

/**
 * Subida de archivos a Vercel Blob con TRES modos. El modo se discrimina
 * por la forma del request.
 *
 * ── Modo A: Client-upload (RECOMENDADO para archivos grandes) ──────────
 * El cliente (browser admin O agente M2M) usa el flujo handleUpload: hace
 * un POST con body JSON `{ type: 'blob.generate-client-token', ... }`,
 * recibe un token efímero, y sube el archivo DIRECTO a Blob storage. El
 * archivo NUNCA pasa por esta función → **se salta el límite de 4.5 MB
 * de Vercel Functions** (soporta hasta 5 TB con multipart automático).
 *
 *   - Browser admin: autoriza por sesión Supabase + isAdmin().
 *   - Agente M2M: autoriza por secret en clientPayload
 *     (JSON.stringify({ secret: TOOLS_AGENT_SECRET })).
 *
 * La autorización vive en onBeforeGenerateToken (lo exige la doc de
 * Vercel Blob: nunca generar token sin autenticar).
 *
 * ── Modo B: M2M multipart legacy (solo archivos < 4.5 MB) ──────────────
 * Header Authorization: Bearer ${TOOLS_AGENT_SECRET} + multipart/form-data
 * con `file`. Sube server-side con put(). CAPADO a 4.5 MB por el límite
 * de la función. Se mantiene por retrocompatibilidad con agentes que aún
 * no migraron al client-upload. Para archivos grandes, usar Modo A.
 *
 * Discriminación:
 *   - Authorization header presente → Modo B (multipart legacy).
 *   - Sin header → Modo A (client-upload handleUpload), con auth dual
 *     (sesión admin O secret en clientPayload) dentro del callback.
 */

const ALLOWED_PATH_PREFIXES = [
  "use-cases/",
  "marketing/",
  "courses/",
  "team/",
  "sectors/",
  "blog/",
  "tools/",
] as const

const ALLOWED_CONTENT_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-matroska",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
] as const

const MAX_CLIENT_BYTES = 50 * 1024 * 1024 // 50 MB — client-upload directo a Blob
const MAX_M2M_BYTES = 4 * 1024 * 1024 // 4 MB — multipart legacy (bajo el límite 4.5MB de la función)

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

function bearerOk(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false
  return secretOk(authHeader.slice("Bearer ".length).trim())
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization")

  // ─── Modo B: M2M multipart legacy (< 4.5 MB) ──────────────────────────
  if (authHeader) {
    if (!bearerOk(authHeader)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return NextResponse.json(
        { error: "Body inválido (esperaba multipart/form-data)" },
        { status: 400 },
      )
    }

    const file = formData.get("file")
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Campo 'file' requerido" }, { status: 400 })
    }
    if (file.size > MAX_M2M_BYTES) {
      return NextResponse.json(
        {
          error: `Archivo > 4 MB. El upload multipart está capado por el límite de 4.5 MB de Vercel Functions. Usa el flujo client-upload (Modo A) para archivos grandes — ver SKILL §5.3.`,
          code: "USE_CLIENT_UPLOAD",
        },
        { status: 413 },
      )
    }
    if (!ALLOWED_CONTENT_TYPES.includes(file.type as (typeof ALLOWED_CONTENT_TYPES)[number])) {
      return NextResponse.json(
        { error: `MIME no permitido. Aceptados: ${ALLOWED_CONTENT_TYPES.join(", ")}` },
        { status: 400 },
      )
    }

    const rawPathname = formData.get("pathname")
    let pathname: string
    if (typeof rawPathname === "string" && rawPathname.length > 0) {
      if (!ALLOWED_PATH_PREFIXES.some((p) => rawPathname.startsWith(p))) {
        return NextResponse.json(
          { error: `Pathname debe empezar por uno de: ${ALLOWED_PATH_PREFIXES.join(", ")}` },
          { status: 400 },
        )
      }
      pathname = rawPathname
    } else {
      const slug = formData.get("slug")
      const rawName =
        typeof slug === "string" && slug.length > 0 ? slug : file.name
      const safeName =
        rawName.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) ||
        "upload"
      pathname = `blog/uploads/${randomUUID()}-${safeName}`
    }

    try {
      const blob = await put(pathname, file, { access: "public", contentType: file.type })
      console.log(`[blob/upload-token] M2M multipart pathname=${blob.pathname} size=${file.size}`)
      return NextResponse.json({ url: blob.url, pathname: blob.pathname })
    } catch (e) {
      console.error("[blob/upload-token] M2M multipart error:", e)
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Error subiendo a Blob" },
        { status: 500 },
      )
    }
  }

  // ─── Modo A: client-upload (handleUpload) — browser admin O agente M2M ─
  // Pre-leemos la sesión (sin rechazar): la auth real se decide dentro de
  // onBeforeGenerateToken, donde tenemos acceso al clientPayload del agente.
  let isAdminSession = false
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user?.id) isAdminSession = await isAdmin(user.id)
  } catch {
    /* sin sesión → isAdminSession queda false */
  }

  let body: HandleUploadBody
  try {
    body = (await request.json()) as HandleUploadBody
  } catch {
    return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 })
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        // Auth dual: sesión admin (browser) o secret M2M (agente).
        let viaAgent = false
        if (!isAdminSession && clientPayload) {
          try {
            const parsed = JSON.parse(clientPayload) as { secret?: string }
            viaAgent = secretOk(parsed.secret)
          } catch {
            /* clientPayload no-JSON → no autoriza por agente */
          }
        }
        if (!isAdminSession && !viaAgent) {
          throw new Error("No autorizado: requiere sesión admin o secret de agente válido")
        }

        if (!ALLOWED_PATH_PREFIXES.some((p) => pathname.startsWith(p))) {
          throw new Error(
            `Pathname no permitido. Prefijos válidos: ${ALLOWED_PATH_PREFIXES.join(", ")}`,
          )
        }

        return {
          allowedContentTypes: [...ALLOWED_CONTENT_TYPES],
          maximumSizeInBytes: MAX_CLIENT_BYTES,
          // NO devolvemos el secret en tokenPayload (no se persiste).
          tokenPayload: JSON.stringify({ via: viaAgent ? "agent" : "admin" }),
        }
      },
      onUploadCompleted: async ({ blob }) => {
        // El cliente (agente o browser) ya recibe la URL del upload() y la
        // persiste él mismo en tool_presets / blog_posts. Aquí solo log.
        console.log(`[blob/upload-token] client-upload completed pathname=${blob.pathname}`)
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
