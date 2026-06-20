"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"

interface SelectOption {
  value: string
  label: string
}

interface CustomSelectProps {
  name: string
  defaultValue?: string
  options: SelectOption[]
  className?: string
}

export function CustomSelect({ name, defaultValue, options, className = "" }: CustomSelectProps) {
  const initial = options.find((o) => o.value === defaultValue) ?? options[0]
  const [selected, setSelected] = useState<SelectOption>(initial)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener("mousedown", handleOutsideClick)
    return () => document.removeEventListener("mousedown", handleOutsideClick)
  }, [open])

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <input type="hidden" name={name} value={selected.value} />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 bg-background/70 px-3 text-sm outline-none transition hover:border-sky-400/40 focus-visible:border-sky-400/60 focus-visible:ring-2 focus-visible:ring-sky-400/10"
      >
        <span>{selected.label}</span>
        <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="absolute left-0 top-[calc(100%+6px)] z-50 min-w-full overflow-hidden rounded-xl border border-white/10 bg-background/95 shadow-2xl shadow-black/40 backdrop-blur-xl">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => { setSelected(option); setOpen(false) }}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm transition hover:bg-sky-400/10 hover:text-sky-200"
            >
              <span>{option.label}</span>
              {selected.value === option.value ? <Check className="size-3.5 shrink-0 text-sky-300" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
