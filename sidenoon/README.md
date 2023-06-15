# Sidenoon

Plataforma de streaming de películas y series: catálogo, reproductor con calidad
adaptativa, valoraciones y comentarios, y un back-office completo para subir y
gestionar el contenido.

La pieza que la diferencia es que **el pipeline de vídeo es propio**. Cuando un
administrador sube un fichero, un worker independiente lo transcodifica con ffmpeg
a varias resoluciones, lo segmenta en HLS y lo publica en S3. El reproductor del
cliente también está escrito a mano sobre `hls.js`.

---

## Arquitectura

```
                 ┌──────────────┐
                 │    client    │  Next.js — catálogo y reproductor
                 └───────┬──────┘
                    HTTP │ WebSocket
                 ┌───────┴──────┐
                 │    server    │  Express — API, auth, catálogo
                 └───┬───────┬──┘
        HTTP + clave │       │ Mongoose
         compartida  │       │
        ┌────────────┴─┐  ┌──┴────────┐
        │process-server│  │  MongoDB  │
        │   (ffmpeg)   │  └───────────┘
        └──────┬───────┘
               │ renditions HLS
        ┌──────┴───────┐
        │    AWS S3    │ ──► el cliente lee los .m3u8/.ts directamente
        └──────────────┘
```

Los tres servicios se despliegan por separado. `server` y `process-server` se
autentican entre sí con una clave compartida (`PROCESS_SECRET_KEY`) que viaja en
la cabecera `processsecretkey`; el `process-server` no expone nada al exterior.

### Los tres servicios

| Servicio | Puerto | Responsabilidad |
|---|---|---|
| `client` | 3000 | Catálogo, buscador, reproductor, perfil, panel de administración |
| `server` | 4000 (HTTP) / 5000 (WS) | Auth JWT, catálogo, valoraciones, comentarios, estadísticas, subidas a S3 |
| `process-server` | 6000 (HTTP) / 6001 (WS) | Transcodificación con ffmpeg, marca de agua, empaquetado HLS |

---

## Cómo funciona la subida de un vídeo

1. El administrador sube el máster y el póster desde el panel.
2. `server` deja ambos en S3 bajo `media/uploads/…` y crea el documento en MongoDB.
3. `server` avisa al `process-server` (`POST /process/processMedia`).
4. El worker descarga el máster, lo escala a las distintas resoluciones con ffmpeg
   y genera los segmentos `.ts` con su `playlist.m3u8` por rendition, más un
   `master.m3u8` que las lista todas.
5. El progreso vuelve al panel en tiempo real por Socket.IO.
6. Al terminar, las renditions suben a S3 y los temporales se borran. Si algo
   falla en cualquier paso, se limpia la carpeta y se revierte el documento.

El reproductor del cliente pide el `master.m3u8` y `hls.js` se encarga de saltar
entre calidades según el ancho de banda disponible.

---

## Modelo de datos

Contenido jerárquico: `Serie` → `Season` → `Chapter`, y `Movie` como entidad
independiente. Alrededor de ambos: `Rate` (valoraciones), `Comment` con `Reply`
(hilos de un nivel), `View` (reanudar donde lo dejaste) y `Visit`.

Para el back-office: `Search` registra qué busca la gente y qué no encuentra, y
`Error` recoge los fallos del reproductor que reporta el cliente — las dos
alimentan las pantallas de estadísticas del panel.

Autenticación con `User`, `Verification` (alta por email), `RecoverPassword` y
`EditConfirmation`.

---

## Puesta en marcha

Necesitas MongoDB, ffmpeg en el `PATH` y un bucket de S3.

```bash
# 1 — API principal
cd server
cp .env.example .env      # rellena DATABASE_URI, SECRET_KEY, S3_*, PROCESS_SECRET_KEY
npm install
npm run dev

# 2 — worker de vídeo (misma PROCESS_SECRET_KEY que el server)
cd ../process-server
cp .env.example .env
npm install
npm run dev

# 3 — frontend
cd ../client
cp .env.example .env.local
npm install
npm run dev
```

En `http://localhost:3000`. El usuario administrador se crea al arrancar el
servidor con las credenciales de `ADMIN_*`.

---

## Detalles de implementación que merecen una mirada

- **[`client/components/player/Player.js`](./client/components/player/Player.js)** —
  el reproductor completo: selector de calidad, gestos táctiles, atajos de teclado,
  buffering y reporte de errores al servidor.
- **[`process-server/src/controllers/process.js`](./process-server/src/controllers/process.js)** —
  la cadena de ffmpeg: escalado, segmentación y generación de los playlists.
- **[`server/src/controllers/upload.js`](./server/src/controllers/upload.js)** —
  la coordinación S3 ↔ worker, con limpieza de temporales en cada rama de error.

---

## Contexto

Desarrollado en 2022 sobre el stack de la época: Next.js con el directorio
`pages`, Redux con thunks y Babel para el build del servidor.
