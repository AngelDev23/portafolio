"use client"

import { useState, useEffect } from "react"
import { Sparkles } from "lucide-react"

interface FloatingCTAProps {
  onCTAClick?: () => void
}

export function FloatingCTA({ onCTAClick }: FloatingCTAProps = {}) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      const ctaSection = document.getElementById("course-cta")

      let showButton = scrollY > 200

      if (ctaSection) {
        const rect = ctaSection.getBoundingClientRect()
        if (rect.top < window.innerHeight - 100) showButton = false
      }

      setIsVisible(showButton)
    }

    window.addEventListener("scroll", handleScroll)
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleClick = () => {
    if (onCTAClick) {
      onCTAClick()
      return
    }
    document.getElementById("course-cta")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div
      className={`
        fixed bottom-6 left-1/2 -translate-x-1/2 z-50
        transition-all duration-500
        ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none"}
      `}
    >
      <button
        onClick={handleClick}
        className="
          group relative
          flex items-center gap-3
          px-8 py-4
          rounded-full
          bg-gradient-to-r from-primary via-accent to-chart-2
          text-foreground
          font-semibold text-lg
          shadow-2xl shadow-primary/40
          transition-all duration-300
          hover:scale-105
          hover:shadow-primary/60
        "
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary via-accent to-chart-2 blur-xl opacity-50 group-hover:opacity-70 transition-opacity pointer-events-none" />
        <span className="relative flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Empezar ahora
        </span>
      </button>
    </div>
  )
}
