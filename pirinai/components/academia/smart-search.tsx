"use client"

import { useState, useEffect } from "react"
import { ArrowRight } from "lucide-react"
import { DevLabel } from "@/components/dev-label"

const placeholderExamples = [
  "Videos para mi inmobiliaria",
  "Automatizar facturas",
  "Crear una app",
  "Avatar para mi marca",
  "Anuncios para vender",
  "Landing page con IA",
  "Automatizar soporte",
  "Fotos de producto",
]

interface SmartSearchProps {
  onSearch: (query: string) => void
  value: string
  onChange: (value: string) => void
}

export function SmartSearch({ onSearch, value, onChange }: SmartSearchProps) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [displayedPlaceholder, setDisplayedPlaceholder] = useState("")
  const [isTyping, setIsTyping] = useState(true)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const currentPlaceholder = placeholderExamples[placeholderIndex]
    let charIndex = 0
    let typingInterval: NodeJS.Timeout

    if (isTyping) {
      typingInterval = setInterval(() => {
        if (charIndex <= currentPlaceholder.length) {
          setDisplayedPlaceholder(currentPlaceholder.slice(0, charIndex))
          charIndex++
        } else {
          setIsTyping(false)
          setTimeout(() => {
            setIsTyping(true)
            setPlaceholderIndex((prev) => (prev + 1) % placeholderExamples.length)
          }, 2000)
        }
      }, 60)
    }

    return () => clearInterval(typingInterval)
  }, [placeholderIndex, isTyping])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) {
      onSearch(value)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-2xl mx-auto">
      <DevLabel name="SmartSearch" />
      <div
        className={`
          relative group
          rounded-full
          bg-foreground/5
          backdrop-blur-xl
          border border-foreground/10
          transition-all duration-500
          ${isFocused ? "border-primary/40 bg-foreground/8" : "hover:border-foreground/20"}
        `}
      >
        {/* Glow effect */}
        <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary/30 via-accent/20 to-chart-2/30 rounded-full blur-xl transition-opacity duration-500 ${isFocused ? "opacity-60" : "opacity-0 group-hover:opacity-30"}`} />

        <div className="relative flex items-center">
          {/* Input field */}
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={displayedPlaceholder + (isTyping ? "_" : "")}
            className="
              flex-1 
              bg-transparent 
              text-foreground 
              text-lg 
              placeholder:text-foreground/30
              focus:outline-none
              py-5
              pl-7
              pr-4
            "
          />

          {/* Submit button */}
          <button
            type="submit"
            className="
              m-2
              w-12
              h-12
              rounded-full
              bg-gradient-to-br from-primary via-accent to-chart-2
              flex items-center justify-center
              transition-all
              duration-300
              hover:scale-105
              hover:shadow-lg
              hover:shadow-primary/30
            "
          >
            <ArrowRight className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
    </form>
  )
}
