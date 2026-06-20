"use client"

import { createClient } from "@/lib/supabase/client"
import { resolveAcademiaBrowseHref } from "@/lib/academia/browse-href"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useAcademiaPathname } from "@/components/academia/public-path-provider"
import { Menu, X } from "lucide-react"
import { DevLabel } from "@/components/dev-label"
import { MagneticButton } from "@/components/academia/magnetic-button"
import { M, V, C, GRAD_MVC } from "@/components/academia/glass-kit"

type AuthState = {
  isLoading: boolean
  isLoggedIn: boolean
  isAdmin: boolean
}

export function Header() {
  const pathname = useAcademiaPathname()
  const dashboardHref = resolveAcademiaBrowseHref(pathname, "/dashboard")
  const adminHref = resolveAcademiaBrowseHref(pathname, "/admin")
  const blogHref = resolveAcademiaBrowseHref(pathname, "/blog")
  const loginHref = `${resolveAcademiaBrowseHref(pathname, "/auth/login")}?next=${encodeURIComponent(dashboardHref)}`
  const signUpHref = resolveAcademiaBrowseHref(pathname, "/auth/sign-up")
  const homeHref = resolveAcademiaBrowseHref(pathname, "/")

  const [authState, setAuthState] = useState<AuthState>({
    isLoading: true,
    isLoggedIn: false,
    isAdmin: false,
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mounted = true
    async function loadAuthState() {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          if (mounted) setAuthState({ isLoading: false, isLoggedIn: false, isAdmin: false })
          return
        }
        const { data: adminUser } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle()
        if (mounted) {
          setAuthState({ isLoading: false, isLoggedIn: true, isAdmin: Boolean(adminUser) })
        }
      } catch {
        if (mounted) setAuthState({ isLoading: false, isLoggedIn: false, isAdmin: false })
      }
    }
    loadAuthState()
    return () => {
      mounted = false
    }
  }, [])

  // Scroll: condensa la isla + actualiza la barra de progreso (sin re-render por frame).
  useEffect(() => {
    let raf = 0
    let last = false
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        const s = y > 12
        if (s !== last) {
          last = s
          setScrolled(s)
        }
        const h = document.documentElement.scrollHeight - window.innerHeight
        const p = h > 0 ? Math.min(1, y / h) : 0
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`
      })
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false)
    document.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [mobileOpen])

  const scrollToCourses = () => {
    setMobileOpen(false)
    document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" })
  }

  const loggedIn = !authState.isLoading && authState.isLoggedIn
  const loggedOut = !authState.isLoading && !authState.isLoggedIn

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <DevLabel name="Header" />

      {/* Barra de progreso de lectura */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
        <div
          ref={progressRef}
          className="h-full origin-left"
          style={{ background: GRAD_MVC, transform: "scaleX(0)" }}
        />
      </div>

      <div
        className={`nav-shell mx-auto flex max-w-7xl items-center justify-between rounded-2xl border ${
          scrolled
            ? "border-white/10 bg-[#0e0820]/70 px-4 py-2.5 shadow-[0_14px_44px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl"
            : "border-transparent bg-transparent px-2 py-3"
        }`}
      >
        {/* Logo */}
        <Link href={homeHref} className="group flex items-center gap-2.5" data-cursor>
          <span className="relative">
            <span
              aria-hidden
              className="absolute inset-0 rounded-lg opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-90"
              style={{ background: GRAD_MVC }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.png"
              alt="Pirinai"
              className="relative h-8 w-8 rounded-lg ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-tight text-foreground">Pirinai</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-foreground/45 transition-colors duration-300 group-hover:text-foreground/70">
              Academy
            </span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-7 sm:flex">
          <nav className="flex items-center gap-7">
            <NavSlide href={blogHref} label="Blog" color={C} active={pathname.includes("/blog")} />
            <NavSlideButton onClick={scrollToCourses} label="Cursos" color={V} />
            {loggedOut && <NavSlide href={loginHref} label="Entrar" color={M} />}
          </nav>

          <div className="flex items-center gap-3">
            {loggedIn && (
              <>
                <FillLink href={dashboardHref} label="Panel alumno" fill={M} />
                {authState.isAdmin && <FillLink href={adminHref} label="Panel admin" fill={C} />}
              </>
            )}
            {loggedOut && <FillLink href={signUpHref} label="Registrarme" fill={V} />}

            <MagneticButton
              onClick={scrollToCourses}
              strength={0.4}
              className="nav-cta px-5 py-2.5 text-[13px] font-bold uppercase tracking-wider text-white"
            >
              Empezar
            </MagneticButton>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 sm:hidden">
          <MagneticButton
            onClick={scrollToCourses}
            strength={0.3}
            className="nav-cta px-4 py-2 text-[12px] font-bold uppercase tracking-wider text-white"
          >
            Empezar
          </MagneticButton>
          <button
            type="button"
            onClick={() => setMobileOpen((s) => !s)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-foreground/80 backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/10 hover:text-foreground"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 top-0 z-40 sm:hidden" role="dialog" aria-modal="true" aria-label="Menú principal">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-background/85 backdrop-blur-md"
          />
          <nav className="nav-drawer relative mx-3 mt-20 overflow-hidden rounded-2xl border border-white/10 bg-[#0e0820]/95 p-3 shadow-2xl backdrop-blur-xl">
            <span aria-hidden className="absolute inset-x-0 top-0 h-[2px]" style={{ background: GRAD_MVC }} />
            <ul className="space-y-2">
              {[
                { el: <MobileLink href={blogHref} label="Blog" /> },
                { el: <MobileButton onClick={scrollToCourses} label="Cursos" /> },
                ...(loggedIn
                  ? [
                      { el: <MobileLink href={dashboardHref} label="Panel alumno" tone="primary" /> },
                      ...(authState.isAdmin ? [{ el: <MobileLink href={adminHref} label="Panel admin" tone="accent" /> }] : []),
                    ]
                  : []),
                ...(loggedOut
                  ? [
                      { el: <MobileLink href={loginHref} label="Entrar" /> },
                      { el: <MobileLink href={signUpHref} label="Registrarme" tone="primary" /> },
                    ]
                  : []),
              ].map((item, i) => (
                <li key={i} className="nav-drawer-item" style={{ animationDelay: `${i * 55}ms` }}>
                  {item.el}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  )
}

/* ── Link de nav con slide vertical ── */
function NavSlide({ href, label, color, active }: { href: string; label: string; color: string; active?: boolean }) {
  return (
    <Link
      href={href}
      data-cursor
      className={`nav-slide text-sm font-medium ${active ? "text-foreground" : "text-foreground/70"}`}
    >
      <span className="ns-in">
        <span className="ns-t">{label}</span>
        <span className="ns-b" style={{ color }}>
          {label}
        </span>
      </span>
    </Link>
  )
}

/* ── Igual que NavSlide pero ejecuta una acción (scroll) ── */
function NavSlideButton({ onClick, label, color }: { onClick: () => void; label: string; color: string }) {
  return (
    <button type="button" onClick={onClick} data-cursor className="nav-slide text-sm font-medium text-foreground/70">
      <span className="ns-in">
        <span className="ns-t">{label}</span>
        <span className="ns-b" style={{ color }}>
          {label}
        </span>
      </span>
    </button>
  )
}

/* ── Botón outline con relleno deslizante ── */
function FillLink({ href, label, fill }: { href: string; label: string; fill: string }) {
  return (
    <Link
      href={href}
      data-cursor
      className="nav-fill rounded-full border px-4 py-2 text-[13px] font-semibold"
      style={{ ["--nf" as string]: fill, borderColor: `${fill}55`, color: fill }}
    >
      <span>{label}</span>
    </Link>
  )
}

/* ── Drawer móvil ── */
function MobileLink({ href, label, tone = "default" }: { href: string; label: string; tone?: "default" | "primary" | "accent" }) {
  const tones =
    tone === "primary"
      ? "border-primary/30 bg-primary/10 text-primary"
      : tone === "accent"
        ? "border-accent/30 bg-accent/10 text-accent"
        : "border-white/10 bg-white/[0.04] text-foreground/85"
  return (
    <Link href={href} className={`block rounded-xl border px-4 py-3 text-base font-medium transition-colors hover:bg-white/10 ${tones}`}>
      {label}
    </Link>
  )
}

function MobileButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-base font-medium text-foreground/85 transition-colors hover:bg-white/10"
    >
      {label}
    </button>
  )
}
