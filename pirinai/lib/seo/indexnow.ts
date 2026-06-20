import "server-only"

/**
 * IndexNow ping helper.
 *
 * IndexNow es un protocolo abierto (indexnow.org) soportado por Bing,
 * Yandex, Naver, Seznam y otros que permite notificarles cambios de URL
 * para indexar en horas en lugar de días. Google NO participa, pero
 * todas las apps que ranquean en Bing (incluido ChatGPT search, que se
 * apoya en Bing) sí.
 *
 * Configuración requerida:
 *
 *  1. Genera una clave aleatoria (hex 32 chars sirve):
 *       openssl rand -hex 32
 *
 *  2. Mete el valor en Vercel env (Production + Preview):
 *       vercel env add INDEXNOW_KEY production
 *       vercel env add INDEXNOW_KEY preview
 *
 *  3. Coloca el fichero `public/<KEY>.txt` con el mismo contenido para
 *     que IndexNow pueda verificar que el dominio te pertenece. Bing lo
 *     fetch-ea automáticamente la primera vez.
 *
 * Sin la env var configurada, las funciones no hacen ping (silenciosamente)
 * — es seguro deployear sin la key, el ping simplemente no ocurre hasta
 * que se configure.
 */

const ENDPOINT = "https://api.indexnow.org/indexnow"

function getKey(): string | null {
  const key = process.env.INDEXNOW_KEY
  if (!key || key.length < 8) return null
  return key
}

/**
 * Ping IndexNow con una o varias URLs. Fire-and-forget: no espera a la
 * respuesta para no bloquear la server action que lo llama.
 *
 * Bing/Yandex desduplican pings repetidos del mismo día, así que es
 * seguro llamar más de la cuenta.
 */
export function pingIndexNow(urls: string[]): void {
  const key = getKey()
  if (!key) return
  if (urls.length === 0) return

  const host = urls[0]
    .replace(/^https?:\/\//, "")
    .split("/")[0]

  const payload = {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls,
  }

  // Fire-and-forget. Importante: no lanzar la promesa pendiente al
  // garbage collector — Next/Vercel puede matar el lambda antes de que
  // resuelva. Lo dejamos detached pero loggeamos errores.
  void fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((res) => {
      if (!res.ok) {
        console.warn(
          `[indexnow] ping fallo: ${res.status} ${res.statusText} para ${urls.length} URLs`,
        )
      } else {
        console.log(`[indexnow] pinged ${urls.length} URL(s)`)
      }
    })
    .catch((e) => {
      console.warn("[indexnow] ping error:", e)
    })
}
