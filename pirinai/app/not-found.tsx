import Link from "next/link"

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-16 opacity-60 hover:opacity-100 transition-opacity">
        <div className="w-8 h-8 rounded-lg bg-foreground/10 backdrop-blur-sm border border-foreground/20 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-foreground">
            <path
              d="M12 2L2 7L12 12L22 7L12 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 17L12 22L22 17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 12L12 17L22 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span className="text-foreground font-medium tracking-tight">Pirinai</span>
      </Link>

      {/* 404 */}
      <p className="text-[9rem] font-bold leading-none text-foreground/8 tracking-tighter select-none">
        404
      </p>

      <h1 className="mt-2 text-2xl font-semibold text-foreground tracking-tight">
        Página no encontrada
      </h1>
      <p className="mt-3 max-w-sm text-muted-foreground leading-relaxed">
        Esta página no existe o ha sido eliminada. Verifica la URL o vuelve al inicio.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
