import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

/**
 * Flowing 3D dotted ribbon surface rendered behind the ORIAN wordmark,
 * undulating continuously in space and brightening subtly near the torch cursor.
 */
export default function HeroDotWave({ pointerRef }) {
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

    let width = canvas.parentElement?.clientWidth || window.innerWidth
    let height = canvas.parentElement?.clientHeight || window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const parent = canvas.parentElement
      width = parent?.clientWidth || window.innerWidth
      height = parent?.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }

    resize()
    window.addEventListener('resize', resize)

    const COLS = 118
    const ROWS = 24
    const FOCAL = 720

    // Six color buckets tailored per theme
    const DARK_BUCKETS = [
      'rgba(37, 68, 198, 0.34)',   // 0: deep sapphire back-fold
      'rgba(21, 118, 255, 0.48)',  // 1: royal operational blue
      'rgba(45, 168, 255, 0.64)',  // 2: electric blue mid
      'rgba(105, 208, 255, 0.78)', // 3: bright sky cyan crest
      'rgba(185, 236, 255, 0.88)', // 4: icy silver-blue front edge
      'rgba(240, 250, 255, 0.96)', // 5: luminous white-ice highlight
    ]
    const LIGHT_BUCKETS = [
      'rgba(147, 197, 253, 0.36)', // 0: airy horizon blue back-fold
      'rgba(96, 165, 250, 0.5)',   // 1: clear cerulean blue
      'rgba(37, 99, 235, 0.66)',   // 2: electric cobalt mid
      'rgba(14, 116, 224, 0.8)',   // 3: crisp azure crest
      'rgba(11, 78, 184, 0.88)',   // 4: deep ink-blue front edge
      'rgba(14, 165, 233, 0.96)',  // 5: bright cyan torch highlight
    ]

    let rafId = 0
    const start = performance.now()

    const render = (now) => {
      const t = reduced ? 0.4 : (now - start) * 0.001
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const isNarrow = width < 640
      ctx.globalAlpha = isNarrow ? 0.52 : 1

      // Read Hero torch coordinates if available
      const activePalette = isLightRef.current ? LIGHT_BUCKETS : DARK_BUCKETS
      const pt = pointerRef?.current
      const tx = pt?.initialized ? pt.curX : width * 0.5
      const ty = pt?.initialized ? pt.curY : height * 0.46

      // Collect points into color buckets so the whole mesh draws in 6 fill() calls
      const buckets = activePalette.map(() => [])

      for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1)
        const baseX = width * (-0.06 + u * 1.12)

        // Ribbon sweeps diagonally behind and slightly beneath ORIAN
        const centerY =
          height * ((isNarrow ? 0.56 : 0.67) - (isNarrow ? 0.18 : 0.27) * u) +
          Math.sin(u * 4.1 - t * 0.9) * (height * (isNarrow ? 0.05 : 0.078)) +
          Math.cos(u * 2.4 + t * 0.52) * (height * 0.038)

        // Continuous twist creates the pinched saddle and flared ribbon silhouette
        const twist = u * 4.5 + Math.sin(u * 2.2 - t * 0.65) * 1.1 - t * 0.55
        const baseSpan = Math.min(height * 0.145, width * 0.22)
        const halfSpan = baseSpan + height * (0.045 * Math.sin(u * 3.0 + t * 0.45))

        // Gentle fade near extreme left/right viewport edges
        const edgeFade = u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1

        for (let r = 0; r < ROWS; r++) {
          const v = (r / (ROWS - 1)) * 2 - 1 // [-1, 1]
          const rv = v * halfSpan
          const ripple = Math.sin(v * 2.5 + u * 5.2 - t * 1.25) * (height * 0.017)

          const dy = rv * Math.cos(twist) + ripple
          const dz = rv * Math.sin(twist)

          const depthScale = FOCAL / (FOCAL - dz * 0.72)
          const sx = baseX + dz * 0.07
          const sy = centerY + dy * depthScale

          if (sx < -8 || sx > width + 8 || sy < -8 || sy > height + 8) continue

          // 0 (back fold) -> 1 (front crest)
          const frontness = Math.max(0, Math.min(1, (dz / (halfSpan || 1) + 1) * 0.5))

          // Subtle cursor torch boost in Hero
          const dist = Math.hypot(sx - tx, sy - ty)
          const torchBoost = dist < 310 ? Math.pow(1 - dist / 310, 1.5) : 0

          // Left-to-right color transition + depth shading + torch highlight
          const luminance = Math.min(
            1,
            (frontness * 0.62 + (1 - u) * 0.28 + torchBoost * 0.55) * (0.68 + edgeFade * 0.32),
          )

          let bIdx = Math.floor(luminance * (activePalette.length - 0.01))
          bIdx = Math.max(0, Math.min(activePalette.length - 1, bIdx))

          const radius = (0.85 + frontness * 1.15 + torchBoost * 0.55) * (0.8 + edgeFade * 0.2)
          buckets[bIdx].push(sx, sy, radius)
        }
      }

      for (let b = 0; b < buckets.length; b++) {
        const pts = buckets[b]
        if (pts.length === 0) continue
        ctx.fillStyle = activePalette[b]
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 3) {
          const x = pts[i]
          const y = pts[i + 1]
          const rad = pts[i + 2]
          ctx.moveTo(x + rad, y)
          ctx.arc(x, y, rad, 0, Math.PI * 2)
        }
        ctx.fill()
      }

      if (!reduced) {
        rafId = requestAnimationFrame(render)
      }
    }

    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [pointerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  )
}
