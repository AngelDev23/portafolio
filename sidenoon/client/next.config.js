/**
 * Los valores se leen del entorno (.env.local o variables del proveedor de
 * deploy). Los defaults apuntan al stack levantado en local — ver .env.example.
 */
const MEDIA_API_URL = process.env.MEDIA_API_URL || "http://localhost:4000/media";

module.exports = {
  env: {
    APP_TITLE: process.env.APP_TITLE || "Sidenoon",
    API_URL: process.env.API_URL || "http://localhost:4000",
    SOCKET_URL: process.env.SOCKET_URL || "http://localhost:5000",
    MEDIA_API_URL,
  },
  images: {
    // El host de imágenes remotas depende del bucket configurado en MEDIA_API_URL.
    domains: [new URL(MEDIA_API_URL).hostname],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};
