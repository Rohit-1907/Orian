import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

const DUST = Array.from({ length: 44 }, (_, i) => ({
  angle: ((i * 137.5) % 360) * (Math.PI / 180),
  dist: 0.42 + ((i * 23) % 52) / 100,
  speed: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 7) * 0.035),
  size: i % 5 === 0 ? 1.75 : 1.05,
  phase: i * 0.72,
}))

const FLARES = [
  { baseAngle: 0.0, orbitSpeed: 0.48, radiusMul: 1.0, scale: 1.05 },
  { baseAngle: Math.PI * 0.34, orbitSpeed: 0.32, radiusMul: 0.99, scale: 0.85 },
  { baseAngle: Math.PI * 0.68, orbitSpeed: 0.56, radiusMul: 1.01, scale: 1.15 },
  { baseAngle: Math.PI * 1.05, orbitSpeed: 0.38, radiusMul: 1.0, scale: 0.9 },
  { baseAngle: Math.PI * 1.42, orbitSpeed: 0.44, radiusMul: 0.985, scale: 0.8 },
  { baseAngle: Math.PI * 1.74, orbitSpeed: 0.28, radiusMul: 1.01, scale: 0.75 },
]

export default function AuthPortalCircle({ progress = 0, submitting = false }) {
  const canvasRef = useRef(null)
  const { isLight } = useTheme()
  const stateRef = useRef({ isLight, progress, submitting, px: 0, py: 0, tx: 0, ty: 0 })

  useEffect(() => {
    stateRef.current.isLight = isLight
    stateRef.current.progress = progress
    stateRef.current.submitting = submitting
  }, [isLight, progress, submitting])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let width = 340
    let height = 340
    let dpr = 1
    let rafId = 0
    let spin = 0
    let smoothProgress = stateRef.current.progress
    let last = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(180, rect.width)
      height = Math.max(180, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      stateRef.current.tx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260))
      stateRef.current.ty = Math.max(-1, Math.min(1, (e.clientY - cy) / 260))
    }

    const drawFlare = (x, y, s, alpha, light) => {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 15 * s)
      glow.addColorStop(0, `rgba(${light ? '19, 140, 255' : '225, 248, 255'}, ${0.9 * alpha})`)
      glow.addColorStop(0.35, `rgba(58, 165, 255, ${0.42 * alpha})`)
      glow.addColorStop(1, 'rgba(21, 148, 255, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y, 15 * s, 0, Math.PI * 2)
      ctx.fill()

      const arm = 6.5 * s
      ctx.save()
      ctx.strokeStyle = `rgba(${light ? '8, 118, 232' : '240, 251, 255'}, ${0.88 * alpha})`
      ctx.lineWidth = 1.15
      ctx.beginPath()
      ctx.moveTo(x - arm, y)
      ctx.lineTo(x + arm, y)
      ctx.moveTo(x, y - arm)
      ctx.lineTo(x, y + arm)
      ctx.stroke()
      ctx.restore()
    }

    const drawArcSweep = (cx, cy, r, startA, endA, colorStart, colorEnd, lw, blur, blurColor) => {
      const sx = cx + Math.cos(startA) * r
      const sy = cy + Math.sin(startA) * r
      const ex = cx + Math.cos(endA) * r
      const ey = cy + Math.sin(endA) * r
      const grad = ctx.createLinearGradient(sx, sy, ex, ey)
      grad.addColorStop(0, colorStart)
      grad.addColorStop(0.65, colorEnd)
      grad.addColorStop(1, blurColor)

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, startA, endA)
      ctx.strokeStyle = grad
      ctx.lineWidth = lw
      ctx.lineCap = 'round'
      if (blur > 0) {
        ctx.shadowBlur = blur
        ctx.shadowColor = blurColor
      }
      ctx.stroke()
      ctx.restore()
    }

    const drawFrame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      const st = stateRef.current
      st.px += (st.tx - st.px) * 0.08
      st.py += (st.ty - st.py) * 0.08
      smoothProgress += (st.progress - smoothProgress) * 0.09

      const speedMul = st.submitting ? 2.5 : 1 + smoothProgress * 0.65
      if (!reduced) {
        spin += dt * speedMul
      }

      const light = st.isLight
      const breathe = 1 + 0.09 * Math.sin(spin * 1.1)
      const boost = (1 + smoothProgress * 0.25 + (st.submitting ? 0.25 : 0)) * breathe

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const cx = width / 2 + st.px * 4
      const cy = height / 2 + st.py * 4
      const R = Math.min(width, height) * 0.305
      const maxHaloR = Math.min(width, height) * 0.48

      // 1. Breathing outer atmospheric glow safely inside canvas edges
      const outerHalo = ctx.createRadialGradient(cx, cy, R * 0.62, cx, cy, maxHaloR)
      if (light) {
        outerHalo.addColorStop(0, `rgba(19, 140, 255, ${0.14 * boost})`)
        outerHalo.addColorStop(0.5, `rgba(56, 189, 248, ${0.06 * boost})`)
        outerHalo.addColorStop(1, 'rgba(244, 247, 252, 0)')
      } else {
        outerHalo.addColorStop(0, `rgba(21, 148, 255, ${0.28 * boost})`)
        outerHalo.addColorStop(0.48, `rgba(11, 56, 168, ${0.13 * boost})`)
        outerHalo.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = outerHalo
      ctx.fillRect(0, 0, width, height)

      // 2. Delicate counter-rotating outer segmented telemetry ring
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-spin * 0.24)
      ctx.beginPath()
      ctx.setLineDash([4, 14, 18, 12])
      ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2)
      ctx.strokeStyle = light ? 'rgba(8, 118, 232, 0.22)' : 'rgba(98, 199, 255, 0.22)'
      ctx.lineWidth = 1.1
      ctx.stroke()
      ctx.restore()

      // 3. Two slowly precessing translucent glass eclipse rings (3D overlapping depth)
      const ox1 = Math.cos(spin * 0.62) * 5.5
      const oy1 = Math.sin(spin * 0.62) * 5.5
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx + ox1, cy + oy1, R * 0.99, 0, Math.PI * 2)
      ctx.strokeStyle = light ? 'rgba(59, 130, 246, 0.22)' : 'rgba(56, 189, 248, 0.22)'
      ctx.lineWidth = 2.8
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(cx - ox1 * 0.85, cy - oy1 * 0.85, R * 0.955, 0, Math.PI * 2)
      ctx.strokeStyle = light ? 'rgba(99, 102, 241, 0.16)' : 'rgba(99, 102, 241, 0.24)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()

      // 4. Inner eclipse core blending seamlessly
      ctx.save()
      const coreGrad = ctx.createRadialGradient(cx, cy - R * 0.15, R * 0.08, cx, cy, R * 0.96)
      if (light) {
        coreGrad.addColorStop(0, 'rgba(244, 248, 255, 0.96)')
        coreGrad.addColorStop(0.75, 'rgba(224, 238, 255, 0.88)')
        coreGrad.addColorStop(1, 'rgba(186, 218, 255, 0.68)')
      } else {
        coreGrad.addColorStop(0, 'rgba(2, 5, 13, 0.95)')
        coreGrad.addColorStop(0.72, 'rgba(4, 11, 26, 0.9)')
        coreGrad.addColorStop(1, 'rgba(11, 38, 92, 0.42)')
      }
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // 5. Continuously swirling internal star dust specks
      ctx.save()
      for (const p of DUST) {
        const a = p.angle + spin * p.speed
        const r = R * (p.dist + Math.sin(spin * 1.1 + p.phase) * 0.04)
        const px = cx + Math.cos(a) * r
        const py = cy + Math.sin(a) * r
        const shimmer = 0.24 + 0.62 * (0.5 + 0.5 * Math.sin(spin * 1.6 + p.phase))
        ctx.fillStyle = light
          ? `rgba(8, 118, 232, ${shimmer * 0.58})`
          : `rgba(175, 234, 255, ${shimmer * (0.55 + smoothProgress * 0.35)})`
        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // 6. Subtle static base ring track
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.strokeStyle = light ? 'rgba(8, 118, 232, 0.22)' : 'rgba(21, 148, 255, 0.28)'
      ctx.lineWidth = 3.5
      ctx.stroke()
      ctx.restore()

      // 7. Continuous 360-deg rotating glowing crescent wave + counter-rotating tail arc
      const headPrimary = spin * 0.78 - Math.PI * 0.35
      const primarySpan = Math.PI * (0.62 + smoothProgress * 0.42)
      drawArcSweep(
        cx,
        cy,
        R,
        headPrimary - primarySpan,
        headPrimary,
        light ? 'rgba(8, 118, 232, 0)' : 'rgba(21, 148, 255, 0)',
        light ? 'rgba(19, 140, 255, 0.85)' : 'rgba(98, 199, 255, 0.95)',
        5.5,
        20 * boost,
        light ? '#0ea5e9' : '#e6f9ff',
      )

      // Crisp inner blazing highlight filament right along the rotating primary head
      drawArcSweep(
        cx,
        cy,
        R,
        headPrimary - primarySpan * 0.42,
        headPrimary,
        'rgba(255, 255, 255, 0)',
        light ? 'rgba(14, 165, 233, 0.95)' : 'rgba(245, 252, 255, 0.98)',
        2.2,
        12,
        light ? '#38bdf8' : '#ffffff',
      )

      // Secondary counter-rotating sapphire ribbon opposite the primary crescent
      const headSecondary = -spin * 0.52 + Math.PI * 0.65
      const secSpan = Math.PI * 0.58
      drawArcSweep(
        cx,
        cy,
        R * 0.995,
        headSecondary - secSpan,
        headSecondary,
        'rgba(99, 102, 241, 0)',
        light ? 'rgba(79, 70, 229, 0.55)' : 'rgba(99, 102, 241, 0.68)',
        3.5,
        12,
        light ? '#6366f1' : '#818cf8',
      )

      // 8. Six star flares continuously orbiting around the full perimeter
      for (let i = 0; i < FLARES.length; i++) {
        const f = FLARES[i]
        const theta = f.baseAngle + spin * f.orbitSpeed
        const fx = cx + Math.cos(theta) * (R * f.radiusMul)
        const fy = cy + Math.sin(theta) * (R * f.radiusMul)
        const alignBoost = Math.max(0, Math.cos(theta - headPrimary))
        const pulse = (0.45 + 0.55 * alignBoost) * (0.7 + 0.3 * Math.sin(spin * 2.1 + i * 1.4))
        drawFlare(fx, fy, f.scale * (0.8 + smoothProgress * 0.28 + alignBoost * 0.22), pulse, light)
      }

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    rafId = requestAnimationFrame(drawFrame)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="relative flex w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="h-[250px] w-[250px] sm:h-[320px] sm:w-[320px] lg:h-[360px] lg:w-[360px]"
      />
    </div>
  )
}
