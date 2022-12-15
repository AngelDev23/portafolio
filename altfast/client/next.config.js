/**
 * Los valores se leen del entorno (.env.local o variables del proveedor de
 * deploy). Los defaults apuntan al stack levantado en local — ver .env.example.
 */
module.exports = {
  env: {
    API_URL: process.env.API_URL || "http://localhost:4000",
    DOWNLOAD_URL: process.env.DOWNLOAD_URL || "http://localhost:4000/download",
    SOCKET_URL: process.env.SOCKET_URL || "http://localhost:5000",
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};
