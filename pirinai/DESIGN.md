# Pirinai Academy — Sistema de diseño (contrato)

> Documento canónico. Cualquier rediseño o página nueva sigue esto.
> Objetivo: una web **editorial, dark, técnica y con criterio humano** —
> NO el look "AI SaaS" genérico (glass + glow + gradiente cyan + Inter).
>
> Base: el sistema `blog-paper` que ya existe en `/blog/[slug]` (lo bueno
> que tenemos) + principios de Refactoring UI, el skill frontend-design de
> Anthropic y los DESIGN.md de Linear/Vercel.

---

## 0. Principio rector

**Tenemos dos lenguajes en conflicto. Ganamos con UNO: el editorial.**

- ✅ Bueno (extender a todo el sitio): `blog-paper` — superficies con
  jerarquía, columnas de lectura, hairlines, eyebrows mono, bleed de
  figuras, serif puntual.
- ❌ A erradicar: glassmorphism, glows neón, `gradient-text` cyan/azul,
  tres acentos saturados compitiendo, Inter como única voz.

Cuando dudes: **¿esto lo haría una revista/producto serio, o una landing
generada por IA?** Si es lo segundo, fuera.

---

## 1. Color

### Superficies (dark, por elevación — NO glass)
La profundidad se consigue **subiendo luminosidad por capa**, no con
`backdrop-blur`. Cada nivel ~+0.03 de L y un borde hairline.

| Token        | Valor                     | Uso                          |
|--------------|---------------------------|------------------------------|
| `bg`         | `oklch(0.08 0.005 260)`   | Fondo base                   |
| `surface-1`  | `oklch(0.11 0.006 260)`   | Secciones, cards             |
| `surface-2`  | `oklch(0.14 0.008 260)`   | Cards elevadas, popovers     |
| `border`     | `oklch(1 0 0 / 0.08)`     | Hairline por defecto         |
| `border-strong` | `oklch(1 0 0 / 0.14)`  | Bordes con énfasis           |

> Regla: las cards son **sólidas con borde hairline**, no traslúcidas.
> Prohibido `.glass`, `.glass-strong`, `backdrop-blur` decorativo.

### Acento — UNO, con jerarquía
Hoy compiten azul (h230) + violeta (h280) + cyan (h195), los tres
saturados. A partir de ahora:

- **Un acento dominante.** Propuesta: violeta/índigo de marca a chroma
  contenido — `oklch(0.62 0.14 280)` (no 0.20). Coherente con el acento
  que ya usa el blog-paper (`--paper-accent: oklch(0.55 0.2 280)`).
- Cyan/azul quedan **relegados** a usos funcionales puntuales (links de
  código, estados), no como decoración.
- Texto: foreground `oklch(0.95 0 0)`, secundario `oklch(0.65 0 0)`.
- Grises con **temperatura consistente** (toque azulado h260). No mezclar
  familias de hue.

### Prohibido
- `gradient-text` (titulares en color sólido).
- Glows (`box-shadow`/`text-shadow` de color a 20-60px) como decoración.
- Más de un acento por vista compitiendo por atención.

---

## 2. Tipografía

| Rol        | Fuente                     | Notas                                  |
|------------|----------------------------|----------------------------------------|
| Display/H1-H2 | **Pendiente decidir** (grotesk con carácter tipo Geist, o serif editorial coherente con blog-paper) | NO Inter para titulares |
| Body/UI    | Inter                      | Solo cuerpo/UI. Aceptable aquí.        |
| Mono       | JetBrains Mono             | Eyebrows, código, fechas, labels       |
| Wordmark   | UnifrakturMaguntia         | Solo el logo "Pirinai" (verificar uso) |

- Jerarquía por **tamaño + peso + color**, no solo tamaño.
- Titulares: `tracking-tight`, `text-balance`, `line-height` ~1.05-1.1.
- Cuerpo de lectura: medida ~48-70ch, `line-height` 1.6-1.75.
- Eyebrows: mono, uppercase, `tracking-[0.2em-0.32em]`, color tenue.

---

## 3. Espaciado, radios, sombras

- **Escala de espaciado** por sistema (múltiplos de 4/8). Ritmo, no
  uniformidad: secciones respiran, elementos relacionados se agrupan
  (proximidad).
- **Radio**: `0.75rem` cards / `1.5rem` superficies grandes (paper). Coherente.
- **Sombras**: suaves y oscuras para elevación real (no glows de color).
  Patrón: `0 24px 60px -24px rgba(0,0,0,0.6)`.
- **Hairlines** como separadores (`border-b border-white/8`) en vez de
  cajas por todo.

---

## 4. Layout

- Lenguaje **editorial**: eyebrow mono → titular grande → subtítulo →
  hairline → contenido.
- **Asimetría y jerarquía** sobre grids de cards idénticas. Un elemento
  manda (el más reciente, el destacado), el resto secundario.
- Patrón del blog-paper: **columna de lectura estrecha + figuras a bleed**.
- Galería de tools: la **media real** manda (ya aplicado), no iconos
  decorativos.

### 4.1 Anclaje — la regla anti-"todo flota" (CRÍTICA)

El tell de IA más fuerte de Pirinai NO era el color: era que **todo está
centrado y flotando** (hero centrado, cards centradas, títulos centrados,
elementos sueltos en el vacío). Las webs con criterio **anclan** el
contenido a una estructura que se siente.

- **Alineación a un eje IZQUIERDO**, no `text-center` por defecto. El
  texto editorial cuelga de un margen izquierdo común. Centrar solo
  excepcionalmente y a propósito.
- **Hairlines que estructuran**: líneas horizontales (`border-t`/`border-b`
  `border-white/10`) que dividen secciones y dan rejilla. Una línea que se
  extiende desde un eyebrow ancla el bloque.
- **Contenedores que sujetan**: las cards viven dentro de un grid con
  bordes/divisores compartidos (`divide-*`, borde contenedor), no flotando
  sueltas con su sombra cada una.
- **Un ancho de contenido consistente** (`max-w-6xl mx-auto px-6/10`) que
  define el "frame" del sitio. Todo cuelga de ese frame, no del centro de
  la pantalla.
- **Asimetría intencional** > simetría perfecta. El peso visual a un lado.

> Squint test del anclaje: entorna los ojos. ¿Ves una estructura (ejes,
> líneas, columnas) o ves manchas flotando centradas? Si es lo segundo,
> falta ancla.

---

## 5. Motion

- Transiciones **deliberadas, 150-300ms**, ease-out. Hover states claros.
- Respetar `prefers-reduced-motion` (ya lo hacéis en varias zonas).
- **Erradicar** lo teatral: rocket-launch, orbital hero, neural-grid
  animado, float/drift/pulse-glow decorativos. Auditar dónde se usan.

---

## 6. Checklist anti-AI-slop (antes de mergear cualquier vista)

- [ ] ¿Cero `.glass` / `backdrop-blur` decorativo? (superficies sólidas + hairline)
- [ ] ¿Cero `gradient-text` / glows de color?
- [ ] ¿Un solo acento dominante, chroma contenido?
- [ ] ¿Titulares en una fuente con carácter (no Inter)?
- [ ] ¿Jerarquía real (tamaño+peso+color), no grid plano de cards iguales?
- [ ] ¿Profundidad por elevación de superficie, no por efectos?
- [ ] ¿Transiciones 150-300ms, sin animación teatral?
- [ ] ¿Pasaría el "squint test" (jerarquía legible entornando los ojos)?

---

## 7. Estado de migración

| Zona            | Estado                                              |
|-----------------|-----------------------------------------------------|
| `/blog/[slug]`  | ✅ Referencia (blog-paper editorial)                |
| `/tools` (galería) | 🟡 Media real ok; queda quitar tells residuales  |
| `/tools/[slug]` | 🟡 Sobrio; revisar glass/badges                     |
| `/tools/[slug]/[preset]` | 🟡 Nebulosas (decisión del jefe) + revisar  |
| Home            | 🔴 AI SaaS (glass, gradient-text, animaciones)      |
| `/venta`        | 🔴 gradient-text + glass                            |
| `/cursos/[slug]`| 🔴 gradient-text + glass                            |

Orden sugerido de migración: P0 (glass + gradient-text global) → paleta
(un acento) → tipografía (display) → home → venta → cursos.

---

*Referencias: Refactoring UI (erikuus/good-ui, jaywilburn/refactoring-ui-skill),
anthropics/skills · frontend-design, VoltAgent/awesome-claude-design
(Linear/Vercel DESIGN.md), rohitg00/awesome-claude-design (anti-slop).*
