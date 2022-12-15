# Altfast

Almacenamiento y compartición de archivos en la nube. El usuario sube ficheros,
los organiza en carpetas anidadas, y genera enlaces públicos para compartirlos.
Encima de eso hay un sistema de planes, monedero y pagos, y un panel de
administración con estadísticas, anuncios y moderación de contenido reportado.

---

## Arquitectura

```
┌──────────────┐   HTTP + WebSocket   ┌──────────────┐
│    client    │ ───────────────────► │    server    │
│   Next.js    │                      │   Express    │
└──────────────┘                      └───┬──────┬───┘
                                          │      │
                              ┌───────────┴─┐  ┌─┴───────┐
                              │  storage/   │  │ MongoDB │
                              │ (disco)     │  └─────────┘
                              └─────────────┘
```

| Servicio | Puerto | Responsabilidad |
|---|---|---|
| `client` | 3000 | Explorador de archivos, panel de usuario, back-office |
| `server` | 4000 (HTTP) / 5000 (WS) | Auth JWT, ficheros y carpetas, descargas, pagos, administración |

---

## Lo que tiene dentro

**Enlaces de descarga con token efímero.** Compartir un fichero no expone su ruta.
El servidor emite un `DownloadToken` con un índice TTL de MongoDB que lo borra
solo a la hora. Si el token no existe o ya caducó, la petición se redirige a la
página pública del recurso en vez de devolver el fichero.

**Descarga de carpetas como ZIP.** Cuando lo compartido es una carpeta, el
servidor la recorre en profundidad, reconstruye el árbol en un directorio temporal
y lo empaqueta con `adm-zip` en el momento de la descarga. No hay ZIPs
pre-generados que mantener sincronizados.

**Papelera con restauración.** Los ficheros y carpetas llevan `trash` y `banned`
como banderas en lugar de borrarse. Todas las consultas del explorador las
filtran, así que restaurar es cambiar un booleano.

**Planes, monedero y pagos.** `User` guarda `plan`, `balance` y `paymentMethods`.
Los `Payment` pasan por una máquina de estados (`PENDING` → confirmado) que un
administrador resuelve desde el panel.

**Moderación.** Cualquiera puede reportar un recurso compartido. `ReportCooldown`
evita el spam de reportes desde el mismo origen, y el administrador ve la cola en
`/panel/admin/reports`.

**Anuncios.** Sistema de comunicados con CRUD desde el back-office, visibles para
todos los usuarios en su panel.

---

## Modelo de datos

`Folder` y `File` forman el árbol, cada uno con referencia a su padre y las
banderas `trash` / `banned` / `link`. Alrededor:

- `DownloadToken` — enlaces efímeros (TTL 1 h)
- `DownloadReport` + `ReportCooldown` — moderación
- `Payment` — movimientos del monedero
- `Announcement` — comunicados del administrador
- `Visit` y `Error` — telemetría del panel de estadísticas
- `User`, `Verification`, `RecoverPassword`, `ChangePassword`,
  `EditEmailConfirm`, `EditPasswordConfirm` — cuentas y sus flujos de confirmación
  por correo

---

## Puesta en marcha

Necesitas MongoDB y un servidor SMTP (para verificación de cuenta y recuperación
de contraseña).

```bash
# API
cd server
cp .env.example .env      # DATABASE_URI, SECRET_KEY, ADMIN_*, SMTP_*
npm install
npm run dev

# Frontend
cd ../client
cp .env.example .env.local
npm install
npm run dev
```

En `http://localhost:3000`. El administrador se crea al arrancar el servidor con
las credenciales de `ADMIN_*`.

Los ficheros subidos van a `server/storage/`, que está fuera del control de
versiones.

---

## Contexto

Desarrollado en 2022 sobre el stack de la época: Next.js con el directorio
`pages`, Redux con thunks y Babel para el build del servidor.
