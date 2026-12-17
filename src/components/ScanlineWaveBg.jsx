import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

/**
 * Animated horizontal telemetry dash / wave-cluster canvas background
 * matching the reference recording's dark scan-dash aesthetic and
 * reacting softly to scroll and cursor position.
 */
export default function ScanlineWaveBg({ subtle = false }) {
  const canvasRef = useRef(null)
  const { isLight } = useTheme()
  const isLightRef = useRef(isLight)

  useEffect(() => {
    isLightRef.current = isLight
  }, [isLight])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const pointer = {
      tx: width * 0.5,
      ty: height * 0.42,
      x: width * 0.5,
      y: height * 0.42,
      active: false,
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    resize()

    const onMove = (e) => {
      pointer.active = true
      pointer.tx = e.clientX
      pointer.ty = e.clientY
    }
    const onLeave = () => {
      pointer.active = false
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)

    const ROW_STEP = 9
    const COL_STEP = 44
    const LINE_H = 1.6

    // Precompute deterministic per-cell jitter so clusters stay crisp and organic
    const hash = (a, b) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
      return s - Math.floor(s)
    }

    let rafId = 0
    const start = performance.now()

    const draw = (now) => {
      const t = reduced ? 0 : (now - start) * 0.00075
      const ease = pointer.active ? 0.16 : 0.04
      pointer.x += (pointer.tx - pointer.x) * ease
      pointer.y += (pointer.ty - pointer.y) * ease

      const scrollOff = window.scrollY * 0.35

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // 4 color buckets so the entire frame renders in just 4 batched fill() calls
      const light = isLightRef.current
      const buckets = light
        ? [
            { color: subtle ? 'rgba(59, 130, 246, 0.11)' : 'rgba(59, 130, 246, 0.16)', rects: [] },
            { color: subtle ? 'rgba(37, 99, 235, 0.15)' : 'rgba(29, 98, 224, 0.22)', rects: [] },
            { color: subtle ? 'rgba(14, 116, 224, 0.2)' : 'rgba(14, 116, 224, 0.3)', rects: [] },
            { color: subtle ? 'rgba(2, 132, 199, 0.26)' : 'rgba(6, 155, 220, 0.42)', rects: [] },
          ]
        : [
            { color: subtle ? 'rgba(91, 75, 255, 0.22)' : 'rgba(98, 76, 255, 0.34)', rects: [] },
            { color: subtle ? 'rgba(28, 108, 255, 0.28)' : 'rgba(28, 118, 255, 0.44)', rects: [] },
            { color: subtle ? 'rgba(21, 148, 255, 0.36)' : 'rgba(21, 162, 255, 0.58)', rects: [] },
            { color: subtle ? 'rgba(84, 210, 255, 0.45)' : 'rgba(84, 214, 255, 0.78)', rects: [] },
          ]

      const cols = Math.ceil(width / COL_STEP) + 1
      const rows = Math.ceil(height / ROW_STEP) + 1
      const rowShift = Math.floor(scrollOff / ROW_STEP)
      const subY = scrollOff % ROW_STEP

      for (let r = 0; r < rows; r++) {
        const y = r * ROW_STEP - subY
        const worldR = r + rowShift
        const wy = worldR * ROW_STEP

        for (let c = 0; c < cols; c++) {
          const jitterX = (hash(c, worldR) - 0.5) * 18
          const x = c * COL_STEP + jitterX
          const cx = x + COL_STEP * 0.4

          // Keep center band slightly calmer so typography reads cleanly, richer on flanks
          const normX = Math.abs(cx / width - 0.5) * 2 // 0 center -> 1 edges
          const edgeBias = 0.22 + normX * 0.42

          // Multi-frequency interference wave creating organic horizontal dash islands
          const w1 = Math.sin(cx * 0.0052 + wy * 0.0068 + t * 0.9)
          const w2 = Math.cos(wy * 0.0095 - cx * 0.0038 - t * 0.65)
          const w3 = Math.sin((cx + wy) * 0.011 - t * 1.1)
          const field = w1 * 0.48 + w2 * 0.34 + w3 * 0.18 // [-1, 1]

          const dist = Math.hypot(cx - pointer.x, y - pointer.y)
          const cursorBoost = dist < 300 ? Math.pow(1 - dist / 300, 1.7) * 0.52 : 0

          const energy = field * 0.5 + 0.5 + edgeBias * 0.28 + cursorBoost
          const threshold = subtle ? 0.84 : 0.78
          if (energy < threshold) continue

          const strength = Math.min(1, (energy - threshold) / 0.52)
          const dashW = 5 + strength * (COL_STEP * 0.88)
          const alignRight = hash(c + 13, worldR + 7) > 0.5
          const dx = alignRight ? x + (COL_STEP - dashW) * 0.6 : x

          let bIdx = 0
          if (cursorBoost > 0.2 || strength > 0.78) bIdx = 3
          else if (strength > 0.52) bIdx = 2
          else if (strength > 0.26) bIdx = 1

          buckets[bIdx].rects.push(dx, y, dashW, LINE_H)
        }
      }

      for (const b of buckets) {
        if (b.rects.length === 0) continue
        ctx.fillStyle = b.color
        ctx.beginPath()
        for (let i = 0; i < b.rects.length; i += 4) {
          ctx.rect(b.rects[i], b.rects[i + 1], b.rects[i + 2], b.rects[i + 3])
        }
        ctx.fill()
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw)
      }
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('mouseleave', onLeave)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [subtle])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  )
}
