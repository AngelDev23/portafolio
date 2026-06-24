# Pirinai

**En producción y en desarrollo activo → [pirinai.com](https://pirinai.com)**

Academia de IA aplicada: sitio público con catálogo de cursos y blog, embudo de
captación y venta con Stripe, área privada para alumnos con herramientas propias,
y un back-office desde el que se gestiona todo.

Es el proyecto **actual** de los cuatro de este portfolio, y el que refleja cómo
trabajo hoy: TypeScript, tests, CI y validación en el borde.

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Server Components) · React 19 |
| Lenguaje | TypeScript |
| Datos y auth | Supabase (Postgres + Auth + Row Level Security) |
| Pagos | Stripe (Checkout y webhooks con verificación de firma) |
| Ficheros | Vercel Blob |
| Validación | Zod |
| Tests | Vitest |
| CI | GitHub Actions |

---

## Cómo está montado

```
app/
├── academia-site/       sitio público — cursos, blog, herramientas, venta
│   ├── admin/           back-office: blog, SEO, marketing, usuarios, tools
│   └── tools/           herramientas para alumnos (prompt refiner, biblioteca)
├── dashboard/           área privada del alumno
├── auth/                login, registro, callback de Supabase
└── api/
    ├── agent/           endpoints que consume el agente de contenido/SEO
    ├── webhooks/stripe  alta de acceso tras el pago
    ├── prompt-chats/    persistencia de conversaciones del prompt refiner
    └── cron/sequence    secuencias de email automatizadas
```

`middleware.ts` resuelve el subdominio `academia.pirinai.com` hacia
`/academia-site` y corta el acceso a las rutas privadas antes de renderizar. La
protección se repite en los server components: el middleware es conveniencia, la
comprobación real está junto a los datos.

---

## Lo que tiene dentro

**Herramientas para alumnos.** El *prompt refiner* es un chat que reescribe y
afina prompts según su categoría. Las conversaciones persisten en las tablas
`prompt_chats` y `prompt_messages` de Supabase, con RLS de forma que cada alumno
solo alcanza las suyas. Al enviar el primer mensaje se crea el chat y la URL pasa
a `/tools/prompt-refiner/[uuid]` sin recargar la página.

**Embudo de captación.** Formularios cualificados, integración con ManyChat y
notificaciones por Telegram. La lógica de cualificación
([`lib/funnel-qualification.ts`](./lib/funnel-qualification.ts)) está aislada de
las rutas y cubierta con tests.

**Agente de contenido y SEO.** Un conjunto de endpoints bajo `/api/agent`
—protegidos con [`lib/agent-auth.ts`](./lib/agent-auth.ts)— que permiten a un
agente publicar artículos, subir assets a Blob con nombre estable, lanzar
auditorías de SEO por lotes y hacer ping a IndexNow.

[`prompt-knowledge/`](./prompt-knowledge) son las reglas de escritura de prompts
que [`lib/prompt-knowledge.ts`](./lib/prompt-knowledge.ts) carga en tiempo de
ejecución según la categoría que elija el alumno.

**Pagos.** El webhook de Stripe verifica la firma
([`lib/stripe-signature.ts`](./lib/stripe-signature.ts), con tests) antes de dar
acceso al curso. Soporta claves de test y de live seleccionadas por modo.

---

## Tests y CI

```bash
pnpm test            # Vitest
pnpm test:coverage
pnpm lint
```

Las suites están junto al código que cubren:
[`lib/funnel.test.ts`](./lib/funnel.test.ts),
[`lib/funnel-qualification.test.ts`](./lib/funnel-qualification.test.ts),
[`lib/stripe-signature.test.ts`](./lib/stripe-signature.test.ts),
[`lib/alert.test.ts`](./lib/alert.test.ts).

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) ejecuta lint, tests y
build en cada push y pull request, cancelando los runs antiguos de la misma rama.

---

## Puesta en marcha

Necesitas un proyecto de Supabase y claves de Stripe en modo test.

```bash
cp .env.example .env.local     # el fichero documenta cada variable
pnpm install
pnpm dev
```

En `http://localhost:3000`. Las migraciones SQL están en
[`supabase/`](./supabase).

---

## Documentación

[`DESIGN.md`](./DESIGN.md) es el sistema de diseño del sitio: tokens, escala
tipográfica y reglas de composición.
