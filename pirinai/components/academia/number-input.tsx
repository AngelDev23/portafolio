"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

interface NumberInputProps {
  name: string
  defaultValue?: number | string
  placeholder?: string
  className?: string
  min?: number
}

export function NumberInput({ name, defaultValue, placeholder, className = "", min = 1 }: NumberInputProps) {
  const initial = defaultValue !== undefined && defaultValue !== "" ? Number(defaultValue) : ""
  const [value, setValue] = useState<number | "">(initial as number | "")

  function decrement() {
    setValue((v) => (typeof v === "number" ? Math.max(min, v - 1) : min))
  }

  function increment() {
    setValue((v) => (typeof v === "number" ? v + 1 : 1))
  }

  return (
    <div className={`flex items-center overflow-hidden rounded-xl border border-white/10 bg-background/70 transition focus-within:border-sky-400/50 ${className}`}>
      <button
        type="button"
        onClick={decrement}
        className="cursor-pointer px-2.5 py-2 text-muted-foreground transition hover:text-sky-300 active:scale-90"
        tabIndex={-1}
      >
        <Minus className="size-3.5" />
      </button>

      <input
        type="number"
        name={name}
        value={value}
        onChange={(e) => {
          if (e.target.value === "") { setValue(""); return }
          const n = Number(e.target.value)
          setValue(Number.isFinite(n) ? Math.max(min, n) : "")
        }}
        placeholder={placeholder}
        min={min}
        className="min-w-0 flex-1 bg-transparent py-2 text-center text-sm outline-none placeholder:text-muted-foreground/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />

      <button
        type="button"
        onClick={increment}
        className="cursor-pointer px-2.5 py-2 text-muted-foreground transition hover:text-sky-300 active:scale-90"
        tabIndex={-1}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}
