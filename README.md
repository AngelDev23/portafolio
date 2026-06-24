# Portfolio — Ángel Liria

Desarrollador full-stack. Este repositorio reúne cuatro productos completos que he
diseñado y construido de extremo a extremo: frontend, API, tiempo real, base de
datos, procesamiento de media y app móvil.

No son ejercicios ni clones de tutorial. Cada uno resuelve un problema distinto y
tiene su propio panel de administración, autenticación, y modelo de datos.

---

## Los proyectos

| Proyecto | Qué es | Piezas | Lo interesante |
|---|---|---|---|
| **[Sidenoon](./sidenoon)** | Plataforma de streaming de películas y series | Web · API · Worker de vídeo | Reproductor HLS propio y transcodificación multi-bitrate con ffmpeg |
| **[Altfast](./altfast)** | Almacenamiento y compartición de archivos en la nube | Web · API | Enlaces de descarga con token efímero, empaquetado de carpetas en ZIP al vuelo, planes y monedero |
| **[Obside](./obside)** | Chat en tiempo real por salas | Web · API · App móvil | Mismo backend sirviendo a Next.js y a React Native |
| **[Pirinai](./pirinai)** · [pirinai.com](https://pirinai.com) | Academia de IA: cursos, blog, embudo de ventas | Web (full-stack) | En producción. Next.js 16 / React 19, Supabase con RLS, Stripe, agentes de contenido y SEO |

---

## El stack, de un vistazo

**Frontend** — Next.js, React, React Native (Expo), Redux (thunk), TailwindCSS,
Framer Motion, hls.js

**Backend** — Node.js, Express, Socket.IO, MongoDB (Mongoose), JWT con Passport,
Nodemailer

**Infraestructura y servicios** — AWS S3, ffmpeg, Supabase (Postgres + Auth + RLS),
Stripe, Vercel Blob, Vitest, GitHub Actions

---

## Cómo está organizado

```
portafolio/
├── sidenoon/          client · server · process-server
├── altfast/           client · server
├── obside/            client · server · mobile-app
└── pirinai/           aplicación Next.js completa
```

Cada carpeta de proyecto tiene su propio `README.md` con la arquitectura, el
modelo de datos y las instrucciones para levantarlo en local. Cada servicio trae
un `.env.example` con todas las variables que necesita.

---

## Cómo empezar

Cada carpeta de proyecto se levanta por separado y no depende de las demás.
Entra en la que te interese y sigue su README: todas necesitan Node 18 o
superior, y las de 2022 además MongoDB.

```bash
git clone https://github.com/AngelDev23/portafolio.git
cd portafolio/sidenoon        # o altfast, obside, pirinai
```

---

## Licencia

[MIT](./LICENSE)
