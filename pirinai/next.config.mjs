/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? 'development',
  },
  experimental: {
    serverActions: {
      // Solo aplica a Server Actions (portadas de admin = imágenes, y archivos
      // de examen de alumnos). Los vídeos grandes suben client-direct a Vercel
      // Blob (/api/blob/upload-token), así que NO necesitan este límite. 500mb
      // era una superficie de DoS innecesaria; 50mb cubre de sobra una imagen o
      // un PDF/clip de examen. Si un examen requiere archivos mayores, subir el
      // valor aquí o migrar ese upload a client-direct Blob.
      bodySizeLimit: "50mb",
    },
  },
  images: {
    unoptimized: true,
  },
  // Sin esto, /academy/curso y /academy/curso/ acaban en 404: Next no sirve
  // index.html de public/ como índice de carpeta (solo la ruta explícita .html).
  async rewrites() {
    return [
      {
        source: '/academy/curso',
        destination: '/academy/curso/index.html',
      },
    ]
  },
  // 301 del slug viejo de la tool (indexado) → nuevo. Los redirects de
  // next.config se evalúan ANTES del middleware, así que aciertan sobre
  // la ruta pública /tools/... antes de que se reescriba a /academia-site.
  async redirects() {
    return [
      {
        source: '/tools/transiciones-inmobiliarias',
        destination: '/tools/movimientos-camara-inmobiliarias',
        permanent: true,
      },
      {
        // Presets y cualquier subruta de la tool.
        source: '/tools/transiciones-inmobiliarias/:path*',
        destination: '/tools/movimientos-camara-inmobiliarias/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
