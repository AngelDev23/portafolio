import { headers } from "next/headers"
import { PublicPathProvider } from "./public-path-provider"

/**
 * Server component: lee el header `x-pirinai-public-path` (setado por
 * `middleware.ts` cuando reescribe `/blog` → `/academia-site/blog`) y monta
 * el provider con el path canónico para que el subárbol de client
 * components genere hrefs correctos en SSR.
 *
 * Nota: leer `headers()` marca el subárbol como dinámico. Es el coste
 * mínimo para que el HTML que ve Googlebot tenga enlaces a `/blog/...` en
 * lugar de `/academia-site/blog/...` (bloqueados por robots.txt).
 */
export async function PublicPathInjector({
  children,
}: {
  children: React.ReactNode
}) {
  const h = await headers()
  const publicPath = h.get("x-pirinai-public-path")
  return <PublicPathProvider value={publicPath}>{children}</PublicPathProvider>
}
