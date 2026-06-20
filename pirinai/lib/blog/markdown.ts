import "server-only"

import { Marked, type Tokens } from "marked"
import markedShiki from "marked-shiki"
import { codeToHtml } from "shiki"

/**
 * Renderer compartido de markdown → HTML para el blog.
 *
 * Soporta:
 *  - GFM (tablas, strikethrough, task lists, GFM alerts oficiales)
 *  - Code blocks con syntax highlighting via Shiki (tema github-dark)
 *  - Bloques mermaid (passthrough; el cliente los renderiza con MermaidLoader)
 *  - Directivas:
 *      :::compare ... :::          dos columnas side-by-side
 *      :::quote --author="X" ... :::  pull quote estilizado
 *
 * Confiamos en el admin/agent gateado y NO sanitizamos el output. El brief
 * del agente explícitamente prohibe HTML inline en el markdown.
 */

// Tema cambiado a github-light cuando movimos el render a un "paper" claro
// en /blog/[slug] (PR del rediseño tipo periódico). Si volvieras a dark,
// cambia a 'github-dark' o 'one-dark-pro'.
const SHIKI_THEME = "github-light"
const SUPPORTED_LANGS = [
  "ts", "tsx", "js", "jsx", "json", "yaml", "yml", "toml",
  "py", "python", "rb", "ruby", "go", "rust", "rs",
  "sh", "bash", "zsh", "shell",
  "sql", "html", "css", "scss",
  "md", "markdown", "diff",
  "dockerfile", "nginx",
] as const

function isMermaid(lang: string | undefined): boolean {
  return (lang ?? "").toLowerCase().trim() === "mermaid"
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/* ─── GFM Alerts extension ────────────────────────────────────────────── */
// > [!NOTE]
// > Texto del callout.
// Tipos soportados: NOTE, TIP, IMPORTANT, WARNING, CAUTION (spec GitHub).

type AlertType = "note" | "tip" | "important" | "warning" | "caution"

const ALERT_LABEL: Record<AlertType, string> = {
  note: "Nota",
  tip: "Tip",
  important: "Importante",
  warning: "Aviso",
  caution: "Cuidado",
}

const gfmAlertExtension = {
  name: "gfmAlert",
  level: "block" as const,
  start(src: string) {
    return src.match(/^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i)?.index
  },
  tokenizer(this: { lexer: { blockTokens(src: string, tokens?: unknown[]): Tokens.Generic[] } }, src: string) {
    const rule =
      /^(?:>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\n]*\n((?:>[^\n]*(?:\n|$))*))/
    const match = rule.exec(src)
    if (!match) return undefined
    const inner = match[2]
      .split("\n")
      .map((l) => l.replace(/^>\s?/, ""))
      .join("\n")
      .trim()
    return {
      type: "gfmAlert",
      raw: match[0],
      alertType: match[1].toLowerCase() as AlertType,
      tokens: this.lexer.blockTokens(inner, []),
    }
  },
  renderer(this: { parser: { parse(tokens: Tokens.Generic[]): string } }, token: Tokens.Generic) {
    const t = token as Tokens.Generic & { alertType: AlertType; tokens: Tokens.Generic[] }
    const inner = this.parser.parse(t.tokens)
    return `<aside class="callout callout-${t.alertType}" role="note">
  <strong class="callout-label">${ALERT_LABEL[t.alertType]}</strong>
  <div class="callout-body">${inner}</div>
</aside>\n`
  },
}

/* ─── Directives ─────────────────────────────────────────────────────── */
// :::compare
// ## Antes
// contenido
// ## Después
// contenido
// :::
//
// :::quote --author="John Doe"
// Texto del quote
// :::
//
// :::source URL --author="X" --handle="x" --date="YYYY-MM-DD"
// Texto literal del tweet / artículo (cursiva en render).
// :::
//   Plataforma auto-detect del URL: x.com|twitter.com → "x";
//   github.com → "github"; youtube.com|youtu.be → "youtube"; resto → "web".

type SourcePlatform = "x" | "github" | "youtube" | "web"
const PLATFORM_LABEL: Record<SourcePlatform, string> = {
  x: "X",
  github: "GitHub",
  youtube: "YouTube",
  web: "la fuente",
}

function detectPlatform(url: string): SourcePlatform {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "")
    if (host === "x.com" || host === "twitter.com") return "x"
    if (host === "github.com") return "github"
    if (host === "youtube.com" || host === "youtu.be") return "youtube"
    return "web"
  } catch {
    return "web"
  }
}

const ALLOWED_DIRECTIVES = ["compare", "quote", "source", "figure"] as const

const directiveExtension = {
  name: "directive",
  level: "block" as const,
  start(src: string) {
    return src.match(/^:::([a-z][a-z0-9-]*)/i)?.index
  },
  tokenizer(this: { lexer: { blockTokens(src: string, tokens?: unknown[]): Tokens.Generic[] } }, src: string) {
    const rule = /^:::([a-z][a-z0-9-]*)([^\n]*)\n([\s\S]*?)\n:::\s*(?:\n|$)/i
    const match = rule.exec(src)
    if (!match) return undefined
    const name = match[1].toLowerCase()
    if (!(ALLOWED_DIRECTIVES as readonly string[]).includes(name)) return undefined
    return {
      type: "directive",
      raw: match[0],
      directive: name,
      attrs: match[2].trim(),
      tokens: this.lexer.blockTokens(match[3], []),
    }
  },
  renderer(this: { parser: { parse(tokens: Tokens.Generic[]): string } }, token: Tokens.Generic) {
    const t = token as Tokens.Generic & {
      directive: string
      attrs: string
      tokens: Tokens.Generic[]
    }
    const inner = this.parser.parse(t.tokens)
    if (t.directive === "compare") {
      return `<div class="compare-block">${inner}</div>\n`
    }
    if (t.directive === "quote") {
      const author = /--author="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const cite = author
        ? `<cite class="quote-author">— ${escapeHtml(author)}</cite>`
        : ""
      return `<blockquote class="pull-quote">${inner}${cite}</blockquote>\n`
    }
    if (t.directive === "source") {
      const urlMatch = t.attrs.match(/^\s*(\S+)/)
      const url = urlMatch ? urlMatch[1] : ""
      const platform = detectPlatform(url)
      const author = /--author="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const handle = /--handle="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const date = /--date="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const image = /--image="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const headerParts: string[] = []
      headerParts.push(
        `<span class="source-platform">${PLATFORM_LABEL[platform]}</span>`,
      )
      if (author) headerParts.push(`<span class="source-author">${escapeHtml(author)}</span>`)
      if (handle) headerParts.push(`<span class="source-handle">@${escapeHtml(handle)}</span>`)
      if (date) headerParts.push(`<time class="source-date">${escapeHtml(date)}</time>`)
      const imageTag = image
        ? `\n  <figure class="source-card-image"><img src="${escapeHtml(image)}" alt="${escapeHtml(author || "Referencia")}" loading="lazy" /></figure>`
        : ""
      const linkTag = url
        ? `\n  <a class="source-card-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Ver en ${PLATFORM_LABEL[platform]} →</a>`
        : ""
      return `<aside class="source-card source-card-${platform}">
  <header class="source-card-header">${headerParts.join("")}</header>${imageTag}
  <div class="source-card-body">${inner}</div>${linkTag}
</aside>\n`
    }
    if (t.directive === "figure") {
      // :::figure URL --source="https://..." --alt="Texto alt"
      // body = caption (markdown). Si no hay body, no se pinta figcaption.
      const urlMatch = t.attrs.match(/^\s*(\S+)/)
      const src = urlMatch ? urlMatch[1] : ""
      const sourceUrl = /--source="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const alt = /--alt="([^"]+)"/.exec(t.attrs)?.[1]?.trim() ?? ""
      const hasCaption = inner.replace(/<[^>]+>/g, "").trim().length > 0
      const sourceLink = sourceUrl
        ? `<a class="figure-source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Fuente ↗</a>`
        : ""
      const caption =
        hasCaption || sourceLink
          ? `\n  <figcaption>${inner}${sourceLink ? `\n    ${sourceLink}` : ""}</figcaption>`
          : ""
      if (!src) return inner
      return `<figure class="figure-ref">
  <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />${caption}
</figure>\n`
    }
    return inner
  },
}

/* ─── Marked instance singleton ───────────────────────────────────────── */

let markedInstance: Marked | null = null

function getMarked(): Marked {
  if (markedInstance) return markedInstance
  const m = new Marked({ gfm: true, breaks: true, async: true })

  // Code block renderer: detect mermaid → passthrough; resto → shiki.
  m.use(
    markedShiki({
      async highlight(code, lang) {
        if (isMermaid(lang)) {
          // Mermaid se renderiza client-side. Devolvemos un nodo pre.mermaid
          // con el source intacto (el cliente lee textContent).
          return `<pre class="mermaid">${escapeHtml(code)}</pre>`
        }
        const language = SUPPORTED_LANGS.includes(
          (lang ?? "text") as (typeof SUPPORTED_LANGS)[number],
        )
          ? (lang as string)
          : "text"
        try {
          return await codeToHtml(code, {
            lang: language,
            theme: SHIKI_THEME,
          })
        } catch {
          // Lang desconocido / fallo de Shiki: caemos a <pre><code> plano.
          return `<pre><code>${escapeHtml(code)}</code></pre>`
        }
      },
    }),
  )

  // Extensions (orden: alerts antes que directivas, ambas antes que defaults)
  m.use({ extensions: [gfmAlertExtension as never, directiveExtension as never] })

  markedInstance = m
  return m
}

/* ─── API pública ─────────────────────────────────────────────────────── */

/** Convierte markdown a HTML. Async porque Shiki es async. */
export async function renderMarkdown(md: string): Promise<string> {
  if (!md.trim()) return ""
  const m = getMarked()
  const html = await m.parse(md)
  return typeof html === "string" ? html : ""
}

/**
 * Tiempo estimado de lectura en minutos a partir del markdown.
 * Asume ~200 palabras/min (lectura cómoda en pantalla).
 */
export function estimateReadingTime(md: string): number {
  const words = md.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

/**
 * Trunca HTML rendered a aproximadamente N caracteres de texto plano,
 * intentando cortar en un boundary de párrafo y cerrando tags abiertos.
 */
export function truncateHtml(html: string, maxTextChars: number): string {
  if (!html) return ""
  let charCount = 0
  let inTag = false
  let cutoff = -1

  for (let i = 0; i < html.length; i++) {
    const ch = html[i]
    if (ch === "<") inTag = true
    else if (ch === ">") inTag = false
    else if (!inTag) {
      charCount++
      if (charCount >= maxTextChars && cutoff < 0) {
        cutoff = i
      }
    }
  }

  if (cutoff < 0) return html

  const tail = html.slice(cutoff)
  const nextParagraph = tail.search(
    /<\/(p|li|h[1-6]|aside|blockquote|div|pre|figure)>/i,
  )
  const endIdx = nextParagraph > 0 ? cutoff + nextParagraph + 4 : cutoff

  const truncated = html.slice(0, endIdx)
  const opens = [...truncated.matchAll(/<([a-z][a-z0-9]*)\b/gi)].map((m) =>
    m[1].toLowerCase(),
  )
  const closes = [...truncated.matchAll(/<\/([a-z][a-z0-9]*)\s*>/gi)].map(
    (m) => m[1].toLowerCase(),
  )

  const VOID_TAGS = new Set([
    "br", "hr", "img", "input", "meta", "link", "source", "area", "base",
  ])
  const stack: string[] = []
  let closeIdx = 0
  for (const t of opens) {
    if (VOID_TAGS.has(t)) continue
    if (closes[closeIdx] === t) {
      closeIdx++
    } else {
      stack.push(t)
    }
  }

  let result = truncated
  while (stack.length) {
    result += `</${stack.pop()}>`
  }
  return result
}

/**
 * Caracteres "de gracia" — extras que se muestran libres después del
 * cutoff oficial del paywall. Hacen que el artículo no termine de golpe;
 * el lector tiene unos párrafos extra naturales antes de chocar contra
 * la pared. Aplicado en page.tsx al calcular previewHtml y lockedHtml.
 */
export const PAYWALL_GRACE_CHARS = 700

/**
 * Devuelve el complemento de truncateHtml: la parte BLOQUEADA del HTML
 * (todo lo que viene después del cutoff). Pensado para renderizarlo
 * detrás del paywall con backdrop-filter blur — así el usuario ve
 * "que hay más contenido" sin poder leerlo claramente.
 *
 * Nota de seguridad: el HTML completo SE ENVÍA al cliente. Un usuario
 * con inspect-element puede leerlo. Si en el futuro se quiere seguridad
 * real, server-side hay que mockear/scramblear el texto antes de mandarlo.
 */
export function getLockedHtml(html: string, maxTextChars: number): string {
  if (!html) return ""
  let charCount = 0
  let inTag = false
  let cutoff = -1

  for (let i = 0; i < html.length; i++) {
    const ch = html[i]
    if (ch === "<") inTag = true
    else if (ch === ">") inTag = false
    else if (!inTag) {
      charCount++
      if (charCount >= maxTextChars && cutoff < 0) {
        cutoff = i
        break
      }
    }
  }

  if (cutoff < 0) return ""

  // Mismo boundary: arrancamos desde el siguiente párrafo
  const tail = html.slice(cutoff)
  const nextParagraph = tail.search(
    /<\/(p|li|h[1-6]|aside|blockquote|div|pre|figure)>/i,
  )
  const startIdx = nextParagraph > 0 ? cutoff + nextParagraph + 4 : cutoff
  return html.slice(startIdx)
}
