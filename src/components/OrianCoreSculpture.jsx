import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

// Trace perimeter of a centered rotated square (diamond) with half-diagonal radius `r`
function diamondPointAt(cx, cy, r, tNorm) {
  const t = ((tNorm % 1) + 1) % 1
  const seg = Math.floor(t * 4)
  const local = t * 4 - seg
  const verts = [
    [cx, cy - r], // top
    [cx + r, cy], // right
    [cx, cy + r], // bottom
    [cx - r, cy], // left
  ]
  const [x1, y1] = verts[seg]
  const [x2, y2] = verts[(seg + 1) % 4]
  return [x1 + (x2 - x1) * local, y1 + (y2 - y1) * local]
}

export default function OrianCoreSculpture() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const { isLight } = useTheme()
  const stateRef = useRef({ isLight, hover: 0, targetHover: 0, tiltX: 0, tiltY: 0, targetTiltX: 0, targetTiltY: 0 })

  useEffect(() => {
    stateRef.current.isLight = isLight
  }, [isLight])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let size = 240
    let dpr = 1
    let rafId = 0
    let inView = true
    let phase = 0
    let last = performance.now()

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      size = Math.max(180, Math.min(rect.width || 240, 260))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
    }

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      stateRef.current.targetHover = 1
      stateRef.current.targetTiltX = Math.max(-1, Math.min(1, nx))
      stateRef.current.targetTiltY = Math.max(-1, Math.min(1, ny))
    }
    const onLeave = () => {
      stateRef.current.targetHover = 0
      stateRef.current.targetTiltX = 0
      stateRef.current.targetTiltY = 0
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry ? entry.isIntersecting : true
        if (inView) last = performance.now()
      },
      { threshold: 0.05 },
    )
    observer.observe(wrap)

    const drawDiamond = (cx, cy, r, strokeStyle, lw = 1, fillStyle = null) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx + r, cy)
      ctx.lineTo(cx, cy + r)
      ctx.lineTo(cx - r, cy)
      ctx.closePath()
      if (fillStyle) {
        ctx.fillStyle = fillStyle
        ctx.fill()
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle
        ctx.lineWidth = lw
        ctx.stroke()
      }
    }

    const drawPulseAlongDiamond = (cx, cy, r, headT, lenT, colorTail, colorHead, lw) => {
      const steps = 20
      for (let i = 0; i < steps; i++) {
        const a0 = headT - lenT * ((i + 1) / steps)
        const a1 = headT - lenT * (i / steps)
        const [x0, y0] = diamondPointAt(cx, cy, r, a0)
        const [x1, y1] = diamondPointAt(cx, cy, r, a1)
        const alpha = 1 - i / steps
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.strokeStyle = i < 3 ? colorHead : colorTail
        ctx.globalAlpha = Math.pow(alpha, 1.55)
        ctx.lineWidth = lw
        ctx.lineCap = 'round'
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      const [hx, hy] = diamondPointAt(cx, cy, r, headT)
      ctx.fillStyle = colorHead
      ctx.beginPath()
      ctx.arc(hx, hy, lw * 1.15, 0, Math.PI * 2)
      ctx.fill()
    }

    const render = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      const st = stateRef.current
      st.hover += (st.targetHover - st.hover) * 0.1
      st.tiltX += (st.targetTiltX - st.tiltX) * 0.12
      st.tiltY += (st.targetTiltY - st.tiltY) * 0.12

      if (!reduced) {
        phase += dt * (0.14 + st.hover * 0.08)
      }

      if (!inView && !reduced) {
        rafId = requestAnimationFrame(render)
        return
      }

      const light = st.isLight
      const cx = size / 2
      const cy = size / 2
      const outerR = size * 0.43
      const midR = size * 0.345
      const innerR = size * 0.245

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      // Subtle interactive tilt transform on inner card container via CSS
      wrap.style.transform = reduced
        ? 'none'
        : `perspective(680px) rotateX(${(-st.tiltY * 7).toFixed(2)}deg) rotateY(${(st.tiltX * 7).toFixed(2)}deg)`

      // 1. Soft atmospheric radial aura centered behind the diamond sculpture (clamped strictly inside canvas)
      const auraR = size * 0.47
      const aura = ctx.createRadialGradient(cx, cy, innerR * 0.3, cx, cy, auraR)
      if (light) {
        aura.addColorStop(0, `rgba(19, 140, 255, ${0.14 + st.hover * 0.08})`)
        aura.addColorStop(0.55, 'rgba(99, 102, 241, 0.05)')
        aura.addColorStop(1, 'rgba(244, 247, 252, 0)')
      } else {
        aura.addColorStop(0, `rgba(21, 148, 255, ${0.24 + st.hover * 0.1})`)
        aura.addColorStop(0.55, 'rgba(110, 52, 255, 0.08)')
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, size, size)

      // 2. Subtle cardinal calibration crosshairs + ticks extending slightly from mid-diamond vertices
      ctx.save()
      ctx.strokeStyle = light ? 'rgba(8, 118, 232, 0.16)' : 'rgba(98, 199, 255, 0.16)'
      ctx.lineWidth = 0.85
      const ext = outerR + 10
      ctx.beginPath()
      ctx.moveTo(cx, cy - ext)
      ctx.lineTo(cx, cy - outerR - 3)
      ctx.moveTo(cx, cy + outerR + 3)
      ctx.lineTo(cx, cy + ext)
      ctx.moveTo(cx - ext, cy)
      ctx.lineTo(cx - outerR - 3, cy)
      ctx.moveTo(cx + outerR + 3, cy)
      ctx.lineTo(cx + ext, cy)
      ctx.stroke()
      ctx.restore()

      // 3. Outer diamond frame with frosted translucent core backdrop
      const outerStroke = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR)
      if (light) {
        outerStroke.addColorStop(0, 'rgba(8, 118, 232, 0.45)')
        outerStroke.addColorStop(0.5, 'rgba(99, 102, 241, 0.25)')
        outerStroke.addColorStop(1, 'rgba(14, 165, 233, 0.48)')
      } else {
        outerStroke.addColorStop(0, 'rgba(98, 199, 255, 0.55)')
        outerStroke.addColorStop(0.5, 'rgba(124, 77, 255, 0.35)')
        outerStroke.addColorStop(1, 'rgba(21, 148, 255, 0.55)')
      }
      drawDiamond(
        cx,
        cy,
        outerR,
        outerStroke,
        1.1,
        light ? 'rgba(255, 255, 255, 0.65)' : 'rgba(5, 11, 24, 0.62)',
      )

      // 4. Revolving circular precision orbital rings spanning cleanly inside the outer frame
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(phase * Math.PI * 1.4)
      ctx.beginPath()
      ctx.setLineDash([3, 8, 14, 8])
      ctx.arc(0, 0, midR * 0.92, 0, Math.PI * 2)
      ctx.strokeStyle = light ? 'rgba(8, 118, 232, 0.28)' : 'rgba(98, 199, 255, 0.28)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-phase * Math.PI * 2.1)
      ctx.beginPath()
      ctx.arc(0, 0, innerR * 0.88, 0, Math.PI * 0.7)
      ctx.strokeStyle = light ? 'rgba(99, 102, 241, 0.55)' : 'rgba(147, 112, 255, 0.72)'
      ctx.lineWidth = 1.6
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, innerR * 0.88, Math.PI, Math.PI * 1.7)
      ctx.strokeStyle = light ? 'rgba(14, 165, 233, 0.55)' : 'rgba(58, 165, 255, 0.75)'
      ctx.stroke()
      ctx.restore()

      // 5. Mid & inner diamonds + traveling signal energy pulses along perimeter edges
      drawDiamond(
        cx,
        cy,
        midR,
        light ? 'rgba(8, 118, 232, 0.2)' : 'rgba(58, 165, 255, 0.24)',
        1,
      )
      drawDiamond(
        cx,
        cy,
        innerR,
        light ? 'rgba(8, 118, 232, 0.28)' : 'rgba(124, 77, 255, 0.34)',
        1,
        light ? 'rgba(244, 248, 255, 0.82)' : 'rgba(4, 10, 22, 0.82)',
      )

      // 2 opposing electric cyan / violet pulses racing smoothly around outer diamond
      ctx.save()
      ctx.shadowBlur = 10
      ctx.shadowColor = light ? 'rgba(19, 140, 255, 0.45)' : 'rgba(98, 199, 255, 0.85)'
      drawPulseAlongDiamond(
        cx,
        cy,
        outerR,
        phase,
        0.18,
        light ? '#0876e8' : '#1594ff',
        light ? '#0284c7' : '#e0f7ff',
        1.75,
      )
      drawPulseAlongDiamond(
        cx,
        cy,
        outerR,
        phase + 0.5,
        0.18,
        light ? '#6366f1' : '#7c4dff',
        light ? '#4f46e5' : '#dcd0ff',
        1.55,
      )
      // Counter-racing inner cyan filament
      drawPulseAlongDiamond(
        cx,
        cy,
        midR,
        -phase * 1.35,
        0.16,
        light ? '#0ea5e9' : '#3aa5ff',
        light ? '#0876e8' : '#bdf0ff',
        1.35,
      )
      ctx.restore()

      // 6. Glowing corner node dots at outer vertices
      const verts = [
        [cx, cy - outerR],
        [cx + outerR, cy],
        [cx, cy + outerR],
        [cx - outerR, cy],
      ]
      for (const [vx, vy] of verts) {
        ctx.fillStyle = light ? '#0876e8' : '#7cd8ff'
        ctx.beginPath()
        ctx.arc(vx, vy, 2.1, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        rafId = requestAnimationFrame(render)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    rafId = requestAnimationFrame(render)

    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerleave', onLeave)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerleave', onLeave)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto mt-10 flex h-56 w-56 items-center justify-center transition-transform duration-200 ease-out sm:mx-0 sm:h-60 sm:w-60"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="pointer-events-none relative z-10 flex flex-col items-center text-center">
        <span
          className={`mb-1.5 inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[.26em] ${
            isLight ? 'text-[#059669]' : 'text-[#43dc9b]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 animate-pulse rounded-full ${
              isLight ? 'bg-[#059669]' : 'bg-[#43dc9b] shadow-[0_0_8px_#43dc9b]'
            }`}
          />
          SYNCED
        </span>
        <span
          className={`font-display text-xs font-semibold uppercase tracking-[.26em] ${
            isLight ? 'text-[#0b1220]' : 'text-white'
          }`}
        >
          ORIAN
        </span>
        <span
          className={`mt-0.5 font-mono text-[10px] uppercase tracking-[.24em] ${
            isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'
          }`}
        >
          CORE
        </span>
      </div>
    </div>
  )
}
