"use client"

/**
 * Compresor de vídeo browser-native usando MediaRecorder + Canvas.
 * Sin dependencias externas. Output WebM VP9 (fallback VP8).
 *
 * Pensado para vídeos de fondo del admin (use-case grid, marketing reels,
 * sector media) — autoplay muted en loop, calidad suficiente para fondo.
 * NO usar para masters de producción ni contenido que requiera audio
 * fidelity alta.
 *
 * Limitaciones:
 *  - Tarda en tiempo real (1 min de vídeo ≈ 1 min de compresión).
 *  - Mantiene el aspect ratio, escala al maxHeight.
 *  - Strip audio por defecto (keepAudio: true para retenerlo).
 *  - Output siempre WebM. Safari 14+ y todos los chromium-based lo soportan.
 *
 * Ratio típico para tus vídeos:
 *    1080p mp4 (con audio) → 720p webm sin audio @ 2Mbps ≈ 80% más pequeño.
 */

export type CompressOpts = {
  /** Altura máxima del vídeo resultante. Default 720. */
  maxHeight?: number
  /** Bitrate de vídeo en bps. Default 2_000_000 (2 Mbps). */
  bitrate?: number
  /** Mantener pista de audio. Default false. */
  keepAudio?: boolean
  /** Callback con progreso 0..1. */
  onProgress?: (frac: number) => void
}

export type CompressResult = {
  file: File
  originalBytes: number
  compressedBytes: number
  durationMs: number
  mimeType: string
}

const MIME_PREFERENCE = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8,opus",
  "video/webm;codecs=vp8",
  "video/webm",
]

function pickMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "video/webm"
  for (const m of MIME_PREFERENCE) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m
    } catch {
      /* sigue */
    }
  }
  return "video/webm"
}

export async function compressVideo(
  file: File,
  opts: CompressOpts = {},
): Promise<CompressResult> {
  if (typeof window === "undefined") {
    throw new Error("compressVideo solo funciona en el browser")
  }
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Tu navegador no soporta MediaRecorder")
  }
  if (!file.type.startsWith("video/") && !/\.(mp4|mov|webm|mkv)$/i.test(file.name)) {
    throw new Error("El archivo no parece ser un vídeo")
  }

  const t0 = performance.now()
  const maxHeight = opts.maxHeight ?? 720
  const bitrate = opts.bitrate ?? 2_000_000
  const keepAudio = opts.keepAudio ?? false

  const video = document.createElement("video")
  const objectUrl = URL.createObjectURL(file)
  video.src = objectUrl
  video.muted = true
  video.playsInline = true
  video.preload = "auto"

  try {
    await new Promise<void>((resolve, reject) => {
      const onMeta = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) resolve()
        else reject(new Error("Vídeo sin duración (¿streaming?)"))
      }
      video.onloadedmetadata = onMeta
      video.onerror = () => reject(new Error("No se pudo leer el vídeo"))
    })

    const scale = video.videoHeight > maxHeight ? maxHeight / video.videoHeight : 1
    // Dimensiones múltiplo de 2 (requisito de muchos codecs)
    const targetW = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2)
    const targetH = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2)

    const canvas = document.createElement("canvas")
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) throw new Error("Canvas context no disponible")

    const stream = canvas.captureStream(30)

    if (keepAudio) {
      try {
        // @ts-expect-error captureStream no está en lib.dom todavía
        const videoStream = (video as HTMLVideoElement).captureStream() as MediaStream
        for (const track of videoStream.getAudioTracks()) stream.addTrack(track)
      } catch {
        /* sigue sin audio */
      }
    }

    const mimeType = pickMimeType()
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: bitrate,
    })
    const chunks: BlobPart[] = []
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data)
    }

    recorder.start(250) // emite chunks cada 250 ms

    let raf = 0
    const draw = () => {
      if (video.paused || video.ended) return
      ctx.drawImage(video, 0, 0, targetW, targetH)
      opts.onProgress?.(
        Math.min(1, video.currentTime / Math.max(0.01, video.duration)),
      )
      raf = requestAnimationFrame(draw)
    }

    await new Promise<void>((resolve, reject) => {
      let settled = false
      const finishOk = () => {
        if (settled) return
        settled = true
        cancelAnimationFrame(raf)
        try {
          if (recorder.state !== "inactive") recorder.stop()
        } catch {
          /* ignore */
        }
      }
      const finishErr = (err: unknown) => {
        if (settled) return
        settled = true
        cancelAnimationFrame(raf)
        try {
          if (recorder.state !== "inactive") recorder.stop()
        } catch {
          /* ignore */
        }
        reject(err instanceof Error ? err : new Error(String(err)))
      }
      video.onended = finishOk
      video.onerror = () => finishErr(new Error("Error reproduciendo"))
      recorder.onstop = () => resolve()
      recorder.onerror = (e: Event) =>
        finishErr(new Error(`MediaRecorder error: ${(e as ErrorEvent).message ?? "desconocido"}`))
      video.play().catch(finishErr)
      draw()
    })

    const blob = new Blob(chunks, { type: "video/webm" })
    const baseName = file.name.replace(/\.[^.]+$/, "")
    const out = new File([blob], `${baseName}-compressed.webm`, {
      type: "video/webm",
      lastModified: Date.now(),
    })

    opts.onProgress?.(1)

    return {
      file: out,
      originalBytes: file.size,
      compressedBytes: out.size,
      durationMs: performance.now() - t0,
      mimeType,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/** Format bytes para UI. */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "—"
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
