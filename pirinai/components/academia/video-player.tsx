"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react"

interface VideoPlayerProps {
  src: string
  title: string
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00"
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, "0")}`
}

export function VideoPlayer({ src, title }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [showPlayPulse, setShowPlayPulse] = useState(false)

  // --- hide controls after idle ---
  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    setShowControls(true)
    hideTimerRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setShowControls(false)
    }, 3000)
  }, [])

  const handleMouseMove = useCallback(() => scheduleHide(), [scheduleHide])

  const handleMouseLeave = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    if (videoRef.current && !videoRef.current.paused) setShowControls(false)
  }, [])

  useEffect(() => () => { if (hideTimerRef.current) clearTimeout(hideTimerRef.current) }, [])

  // --- video events ---
  const onTimeUpdate = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    setCurrentTime(v.currentTime)
    if (v.buffered.length > 0) {
      setBuffered(v.buffered.end(v.buffered.length - 1))
    }
  }, [])

  const onDurationChange = useCallback(() => {
    if (videoRef.current) setDuration(videoRef.current.duration)
  }, [])

  const onPlay = useCallback(() => { setPlaying(true); scheduleHide() }, [scheduleHide])
  const onPause = useCallback(() => { setPlaying(false); setShowControls(true) }, [])
  const onEnded = useCallback(() => { setPlaying(false); setShowControls(true) }, [])

  useEffect(() => {
    const handleFsChange = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handleFsChange)
    return () => document.removeEventListener("fullscreenchange", handleFsChange)
  }, [])

  // --- controls ---
  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      v.play()
    } else {
      v.pause()
    }
    setShowPlayPulse(true)
    setTimeout(() => setShowPlayPulse(false), 400)
    scheduleHide()
  }, [scheduleHide])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }, [])

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current
    if (!v) return
    const val = Number(e.target.value)
    v.volume = val
    v.muted = val === 0
    setVolume(val)
    setMuted(val === 0)
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }, [])

  const seek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressRef.current
    const v = videoRef.current
    if (!bar || !v || !duration) return
    const rect = bar.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    v.currentTime = ratio * duration
    scheduleHide()
  }, [duration, scheduleHide])

  const progressPct = duration ? (currentTime / duration) * 100 : 0
  const bufferedPct = duration ? (buffered / duration) * 100 : 0

  return (
    <div
      ref={containerRef}
      className="group relative aspect-video w-full overflow-hidden bg-black"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video element — no native controls */}
      <video
        ref={videoRef}
        src={src}
        className="h-full w-full object-contain"
        preload="metadata"
        onClick={togglePlay}
        onTimeUpdate={onTimeUpdate}
        onDurationChange={onDurationChange}
        onLoadedMetadata={onDurationChange}
        onPlay={onPlay}
        onPause={onPause}
        onEnded={onEnded}
      />

      {/* Center play/pause pulse */}
      {showPlayPulse && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex size-16 animate-ping-once items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
            {playing
              ? <Play className="size-7 fill-white text-white" />
              : <Pause className="size-7 fill-white text-white" />
            }
          </div>
        </div>
      )}

      {/* Center big play button when paused and controls visible */}
      {!playing && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center"
          aria-label="Reproducir"
        >
          <div className="flex size-20 items-center justify-center rounded-full border border-white/20 bg-black/50 backdrop-blur-md transition-transform hover:scale-110">
            <Play className="size-9 translate-x-0.5 fill-white text-white" />
          </div>
        </button>
      )}

      {/* Controls overlay */}
      <div
        className={`absolute inset-x-0 bottom-0 transition-opacity duration-300 ${showControls ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        {/* Gradient fade */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        <div className="relative space-y-2 px-4 pb-4 pt-8">
          {/* Title */}
          <p className="truncate text-xs font-medium text-white/60">{title}</p>

          {/* Progress bar */}
          <div
            ref={progressRef}
            role="slider"
            aria-label="Progreso del video"
            aria-valuenow={Math.round(progressPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative h-1.5 w-full cursor-pointer rounded-full bg-white/20 hover:h-2.5 transition-all duration-150"
            onClick={seek}
          >
            {/* Buffered */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/25"
              style={{ width: `${bufferedPct}%` }}
            />
            {/* Played */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-400 to-cyan-300"
              style={{ width: `${progressPct}%` }}
            />
            {/* Thumb */}
            <div
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-white shadow-md shadow-sky-400/40 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `${progressPct}%` }}
            />
          </div>

          {/* Bottom row */}
          <div className="flex items-center gap-3">
            {/* Play/pause */}
            <button
              onClick={togglePlay}
              className="cursor-pointer rounded-full p-1.5 text-white/80 transition hover:text-white"
              aria-label={playing ? "Pausar" : "Reproducir"}
            >
              {playing
                ? <Pause className="size-5 fill-current" />
                : <Play className="size-5 translate-x-0.5 fill-current" />
              }
            </button>

            {/* Time */}
            <span className="min-w-[80px] font-mono text-xs tabular-nums text-white/60">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="flex flex-1 items-center justify-end gap-3">
              {/* Volume */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="cursor-pointer rounded-full p-1.5 text-white/80 transition hover:text-white"
                  aria-label={muted ? "Activar sonido" : "Silenciar"}
                >
                  {muted || volume === 0
                    ? <VolumeX className="size-5" />
                    : <Volume2 className="size-5" />
                  }
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/20 accent-sky-400"
                  aria-label="Volumen"
                />
              </div>

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="cursor-pointer rounded-full p-1.5 text-white/80 transition hover:text-white"
                aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              >
                {fullscreen
                  ? <Minimize className="size-5" />
                  : <Maximize className="size-5" />
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
