import "server-only"

// Parsing y selección de variantes para la cualificación pre-msg0.
//
// Contrato JSONB con `lead_magnets.qualification` y `lead_magnets.assets` —
// definido en docs/agente-funnel.md §3.d y §6.4.4. Los parsers son tolerantes:
// cualquier shape inesperado devuelve `null` y el caller cae a flujo legacy
// (servir `asset_url` sin cualificación). Nunca lanzamos.

export type AwarenessLevel =
  | "problem_aware"
  | "solution_aware"
  | "product_aware"
  | "most_aware"

export type AssetVariant = "beginner" | "intermediate" | "advanced"

export type QualificationOption = {
  label: string
  awareness: AwarenessLevel
  asset_variant: AssetVariant
}

export type QualificationConfig = {
  question: string
  options: QualificationOption[]
}

export type AssetsMap = Partial<Record<AssetVariant, string>>

const AWARENESS_LEVELS: AwarenessLevel[] = [
  "problem_aware",
  "solution_aware",
  "product_aware",
  "most_aware",
]
const ASSET_VARIANTS: AssetVariant[] = ["beginner", "intermediate", "advanced"]

function isAwareness(v: unknown): v is AwarenessLevel {
  return typeof v === "string" && (AWARENESS_LEVELS as string[]).includes(v)
}
function isVariant(v: unknown): v is AssetVariant {
  return typeof v === "string" && (ASSET_VARIANTS as string[]).includes(v)
}

/**
 * Parsea el JSONB `qualification` de un lead magnet. Devuelve null si el
 * shape no es válido o si no hay al menos 2 opciones bien formadas (con
 * menos de 2 opciones no tiene sentido preguntar — caemos a legacy).
 *
 * Telegram inline buttons limitan callback_data a 64 bytes. La codificación
 * que usamos es `q:<lm_id>:<idx>`, así que limitamos `options` a 9 (idx 0-8)
 * para mantener margen — en la práctica son 2-3.
 */
export function parseQualification(raw: unknown): QualificationConfig | null {
  if (!raw || typeof raw !== "object") return null
  const obj = raw as Record<string, unknown>
  const question = typeof obj.question === "string" ? obj.question.trim() : ""
  if (!question) return null

  const optsRaw = Array.isArray(obj.options) ? obj.options : []
  const options: QualificationOption[] = []
  for (const r of optsRaw) {
    if (!r || typeof r !== "object") continue
    const o = r as Record<string, unknown>
    const label = typeof o.label === "string" ? o.label.trim() : ""
    if (!label) continue
    if (!isAwareness(o.awareness)) continue
    if (!isVariant(o.asset_variant)) continue
    options.push({
      label,
      awareness: o.awareness,
      asset_variant: o.asset_variant,
    })
    if (options.length >= 9) break
  }
  if (options.length < 2) return null
  return { question, options }
}

/**
 * Parsea el JSONB `assets`. Devuelve un map de variantes presentes. Acepta
 * tanto strings (URL directa) como objetos `{ url: "..." }` por si en el
 * futuro queremos meter metadata (caption, tipo). Por ahora solo extraemos
 * URL.
 */
export function parseAssets(raw: unknown): AssetsMap {
  if (!raw || typeof raw !== "object") return {}
  const obj = raw as Record<string, unknown>
  const out: AssetsMap = {}
  for (const v of ASSET_VARIANTS) {
    const val = obj[v]
    if (typeof val === "string" && val.trim()) out[v] = val.trim()
    else if (val && typeof val === "object") {
      const url = (val as { url?: unknown }).url
      if (typeof url === "string" && url.trim()) out[v] = url.trim()
    }
  }
  return out
}

/**
 * Cuenta cuántas variantes distintas hay en `assets`. Si solo hay 1 (o 0),
 * preguntar al lead es ruido — caemos al flujo legacy con `asset_url`.
 */
export function variantCount(assets: AssetsMap): number {
  return ASSET_VARIANTS.filter((v) => !!assets[v]).length
}

/**
 * Resuelve la URL a entregar dado el variant elegido. Fallback en cascada
 * descendente: si pidieron `advanced` y no existe, intentamos `intermediate`,
 * luego `beginner`, y como último recurso devolvemos `legacyAssetUrl` (el
 * campo `lead_magnets.asset_url` clásico). Devuelve null si no hay nada.
 */
export function selectAssetUrl(
  assets: AssetsMap,
  variant: AssetVariant,
  legacyAssetUrl: string | null,
): string | null {
  // Buscamos hacia abajo desde el variant pedido. Si el cliente pide
  // beginner y solo existe advanced, mejor no servirle advanced (sería
  // peor experiencia que el contenido legacy o nada) — solo cae hacia ABAJO.
  const idx = ASSET_VARIANTS.indexOf(variant)
  if (idx === -1) return legacyAssetUrl
  for (let i = idx; i >= 0; i--) {
    const v = ASSET_VARIANTS[i]
    if (assets[v]) return assets[v] ?? null
  }
  return legacyAssetUrl
}

/**
 * Cuando el LM declara `qualification` pero el lead no responde (caso v1.1
 * con auto-timeout, no implementado todavía) o cuando NO hay qualification
 * pero sí hay `assets` con variantes, derivamos la variante por defecto del
 * `assumed_familiarity` del LM.
 *
 * - `unfamiliar` → `beginner` (asume novato, le damos tutorial).
 * - `familiar`   → `intermediate` (asume product-aware, prompt directo).
 */
export function defaultVariantFor(
  assumedFamiliarity: string | null | undefined,
): AssetVariant {
  return assumedFamiliarity === "familiar" ? "intermediate" : "beginner"
}

export function awarenessFromAssumed(
  assumedFamiliarity: string | null | undefined,
): AwarenessLevel {
  return assumedFamiliarity === "familiar" ? "product_aware" : "problem_aware"
}

/**
 * Construye el callback_data que viaja en cada botón de la pregunta de
 * cualificación. Formato `q:<lmId>:<optionIdx>`. UUID son 36 chars con
 * guiones — total <= 1+1+36+1+1 = 40 bytes (margen sobrado bajo el límite
 * de 64 de Telegram).
 */
export function encodeQualCallback(leadMagnetId: string, optionIdx: number): string {
  return `q:${leadMagnetId}:${optionIdx}`
}

export type ParsedQualCallback = {
  leadMagnetId: string
  optionIdx: number
}

export function decodeQualCallback(data: string): ParsedQualCallback | null {
  if (!data.startsWith("q:")) return null
  const rest = data.slice(2)
  const colon = rest.lastIndexOf(":")
  if (colon === -1) return null
  const leadMagnetId = rest.slice(0, colon)
  const idx = Number(rest.slice(colon + 1))
  if (!leadMagnetId || !Number.isInteger(idx) || idx < 0) return null
  return { leadMagnetId, optionIdx: idx }
}

/**
 * Valor literal que escribimos en `leads.awaiting` mientras esperamos el
 * click del lead a la pregunta de cualificación. Codifica el LM origen para
 * que un `/start` repetido pueda detectar "ya estaba cualificando para este
 * LM" e idempotentemente re-enviar la pregunta.
 */
export function awaitingQualificationValue(leadMagnetId: string): string {
  return `qualification:${leadMagnetId}`
}

export function parseAwaitingQualification(value: string | null): string | null {
  if (!value || !value.startsWith("qualification:")) return null
  const lmId = value.slice("qualification:".length)
  return lmId || null
}
