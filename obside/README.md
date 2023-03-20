# Obside

Chat en tiempo real: salas públicas temáticas, mensajes privados entre usuarios y
emparejamiento con un desconocido al azar. Con web y app móvil nativa sobre el
mismo backend.

---

## Arquitectura

```
┌──────────────┐                        ┌──────────────┐
│    client    │ ──┐              ┌──── │  mobile-app  │
│   Next.js    │   │              │     │ React Native │
└──────────────┘   │              │     └──────────────┘
                   │  HTTP + WS   │
                ┌──┴──────────────┴──┐
                │       server       │  Express + Socket.IO
                └──────────┬─────────┘
                      ┌────┴────┐
                      │ MongoDB │
                      └─────────┘
```

Un solo backend para dos clientes. Ambos comparten la misma forma de estado —
Redux con thunks y los mismos `types` — así que la lógica de la API y los
reducers se traducen casi literalmente entre web y móvil.

| Servicio | Puerto | Responsabilidad |
|---|---|---|
| `client` | 3000 | Web: salas, chat, perfil, back-office de salas |
| `mobile-app` | Expo | App nativa: salas, chat, usuarios, perfil |
| `server` | 4000 (HTTP) / 5000 (WS) | Auth JWT, salas, mensajes, presencia |

---

## Lo que tiene dentro

**Envío optimista con reversión.** El mensaje aparece en pantalla al instante como
"confirmando" (`addConfirmingMessage`). Si el servidor no lo acepta —sala
inexistente, usuario bloqueado, error de persistencia— emite `removeMessage` y el
cliente lo retira. El usuario nunca espera al round-trip para ver lo que escribió.

**Chat aleatorio.** `findRandomChat` mete al usuario en una cola de espera y
empareja a dos desconocidos. Al desconectarse uno, el otro recibe
`randomChatEnded` y vuelve a la cola.

**Presencia y lecturas.** `joinRoom` / `leaveRoom` se difunden a todos los
conectados para mantener la lista de usuarios en línea; el `disconnect` limpia al
usuario de todas las salas en las que estuviera. `readMessages` marca los mensajes
como leídos y avisa al emisor.

**Autenticación de sockets.** El JWT no solo protege las rutas HTTP: la conexión de
Socket.IO se valida con `passport-jwt.socketio` antes de que el socket pueda
suscribirse a nada.

**Cuentas temporales.** `TempUser` permite entrar a probar sin registro completo,
con la opción de convertir la cuenta en permanente después.

---

## Modelo de datos

`Room` (salas públicas) y `Chat` (conversaciones privadas) guardan una lista de
referencias a `Message` más un `lastMessage` desnormalizado, que es lo que ordena
la bandeja de entrada sin tener que agregar sobre la colección de mensajes.

Cuentas: `User`, `TempUser`, `Verification`, `RecoverPassword`, `ChangePassword`.

---

## Puesta en marcha

Necesitas MongoDB y un servidor SMTP.

```bash
# API
cd server
cp .env.example .env      # DATABASE_URI, SECRET_KEY, ADMIN_*, SMTP_*
npm install
npm run dev

# Web
cd ../client
cp .env.example .env.local
npm install
npm run dev

# Móvil — apunta API_URL/SOCKET_URL a la IP de tu máquina en la LAN,
# no a localhost, o el dispositivo no llegará al servidor
cd ../mobile-app
npm install
npm start
```

La web en `http://localhost:3000`; la app se abre con Expo Go escaneando el QR.

---

## Detalles de implementación que merecen una mirada

- **[`server/src/handlers/chat.js`](./server/src/handlers/chat.js)** — todos los
  manejadores de Socket.IO: emparejamiento, difusión de presencia, confirmación y
  reversión de mensajes.
- **[`mobile-app/src/store`](./mobile-app/src/store)** frente a
  **[`client/store`](./client/store)** — la misma capa de estado adaptada a los dos
  entornos.

---

## Contexto

Desarrollado entre 2021 y 2022 sobre el stack de la época: Next.js con el
directorio `pages`, Redux con thunks y Babel para el build del servidor.
