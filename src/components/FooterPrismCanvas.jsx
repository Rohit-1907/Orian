import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

// Isometric diagonal prism rails (-32.5 deg: sloping from top-right down-left)
const ANGLE_RAD = (-32.5 * Math.PI) / 180
const DIR_X = Math.cos(ANGLE_RAD)
const DIR_Y = Math.sin(ANGLE_RAD)
// Perpendicular downward-right normal for spacing parallel rails
const PERP_X = -DIR_Y
const PERP_Y = DIR_X

// Dense parallel lanes spanning the entire upper-right and lower-right closing zone
const RAIL_STEP = 28
const RAIL_MIN_OFFSET = -480
const RAIL_MAX_OFFSET = 580

// Staggered 3D translucent crystal blocks entering from the right/top-right edge across full closing height
const BLOCKS = [
  { lane: -260, len: 148, thick: 28, depth: 17, speed: 60, phase: 0.22, hue: 'indigo' },
  { lane: -140, len: 158, thick: 29, depth: 18, speed: 66, phase: 0.54, hue: 'cyan' },
  { lane: -20, len: 164, thick: 30, depth: 18, speed: 62, phase: 0.14, hue: 'blue' },
  { lane: 96, len: 154, thick: 30, depth: 18, speed: 68, phase: 0.72, hue: 'cyan' },
  { lane: 216, len: 150, thick: 28, depth: 17, speed: 58, phase: 0.36, hue: 'indigo' },
  { lane: 336, len: 156, thick: 29, depth: 18, speed: 64, phase: 0.84, hue: 'blue' },
  { lane: 440, len: 144, thick: 27, depth: 16, speed: 56, phase: 0.48, hue: 'cyan' },
]

function isoPoint(ax, ay, along, across, dropY = 0) {
  return {
    x: ax + along * DIR_X + across * PERP_X,
    y: ay + along * DIR_Y + across * PERP_Y + dropY,
  }
}

function tracePoly(ctx, pts) {
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  ctx.closePath()
}

export default function FooterPrismCanvas() {
  const canvasRef = useRef(null)
  const { isLight } = useTheme()
  const isLightRef = useRef(isLight)

  useEffect(() => {
    isLightRef.current = isLight
  }, [isLight])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let width = 1
    let height = 1
    let dpr = 1
    let rafId = 0
    let inView = true
    let travelOffset = 0
    let lastTime = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }

    const drawFrame = (elapsedStep) => {
      const light = isLightRef.current
      travelOffset += elapsedStep

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Anchor centered in the right closing band spanning both Final Signal CTA and Footer cleanly
      const ax = width * 0.64
      const ay = height * 0.5
      const span = Math.hypot(width, height) * 1.15

      // 1. Parallel diagonal hairline tracks filling upper-right, right, and lower-right edges
      const railAlpha = light ? 0.22 : 0.24
      let railIdx = 0
      for (let lane = RAIL_MIN_OFFSET; lane <= RAIL_MAX_OFFSET; lane += RAIL_STEP) {
        const pStart = isoPoint(ax, ay, -span, lane)
        const pEnd = isoPoint(ax, ay, span, lane)
        const railGrad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y)
        const tint = light
          ? railIdx % 3 === 0
            ? '14, 116, 224'
            : railIdx % 3 === 1
              ? '37, 99, 235'
              : '79, 70, 229'
          : railIdx % 3 === 0
            ? '98, 199, 255'
            : railIdx % 3 === 1
              ? '58, 165, 255'
              : '99, 102, 241'

        railGrad.addColorStop(0, `rgba(${tint}, 0)`)
        railGrad.addColorStop(0.22, `rgba(${tint}, ${railAlpha * 0.72})`)
        railGrad.addColorStop(0.75, `rgba(${tint}, ${railAlpha})`)
        railGrad.addColorStop(1, `rgba(${tint}, ${railAlpha * 0.9})`)

        ctx.beginPath()
        ctx.moveTo(pStart.x, pStart.y)
        ctx.lineTo(pEnd.x, pEnd.y)
        ctx.strokeStyle = railGrad
        ctx.lineWidth = railIdx % 2 === 0 ? 1 : 0.75
        ctx.stroke()
        railIdx++
      }

      // 2. Render prism blocks entering nose-first from the right/top-right edge and slipping down-left
      const sorted = [...BLOCKS].sort((a, b) => a.lane - b.lane)

      for (const b of sorted) {
        const halfL = b.len / 2
        const halfT = b.thick / 2
        const d = b.depth

        const lx = ax + b.lane * PERP_X
        const ly = ay + b.lane * PERP_Y

        // Entry parameter where this lane meets right edge (x = width) or top edge (y = 0)
        const sRight = (width - lx) / DIR_X
        const sTop = (0 - ly) / DIR_Y
        const sEntry = Math.min(sRight, sTop)

        // Exit parameter where this lane crosses left fade zone or bottom edge (y = height)
        const sLeft = (width * 0.2 - lx) / DIR_X
        const sBottom = (height - ly) / DIR_Y
        const sExit = Math.max(sLeft, sBottom)

        if (sEntry < sExit - 20) continue

        // Spawn cleanly offscreen past right/top-right boundary and glide nose-first down-left
        const startS = sEntry + halfL + 40
        const endS = sExit - halfL - 80
        const pathLen = Math.max(200, startS - endS)

        const rawProgress = (b.phase + (travelOffset * b.speed) / pathLen) % 1
        const s = startS - rawProgress * pathLen

        // Top face vertices
        const tFL = isoPoint(ax, ay, s - halfL, b.lane - halfT, -d * 0.35)
        const tBL = isoPoint(ax, ay, s + halfL, b.lane - halfT, -d * 0.35)
        const tBR = isoPoint(ax, ay, s + halfL, b.lane + halfT, -d * 0.35)
        const tFR = isoPoint(ax, ay, s - halfL, b.lane + halfT, -d * 0.35)

        // Bottom extruded base vertices
        const bFL = isoPoint(ax, ay, s - halfL, b.lane - halfT, d * 0.65)
        const bBR = isoPoint(ax, ay, s + halfL, b.lane + halfT, d * 0.65)
        const bFR = isoPoint(ax, ay, s - halfL, b.lane + halfT, d * 0.65)

        ctx.save()

        // Trailing light wake streaming strictly behind the block back toward the right edge
        const wakeHead = isoPoint(ax, ay, s + halfL * 0.35, b.lane)
        const wakeTail = isoPoint(ax, ay, s + halfL + 290, b.lane)
        const wakeGrad = ctx.createLinearGradient(wakeHead.x, wakeHead.y, wakeTail.x, wakeTail.y)
        wakeGrad.addColorStop(0, light ? 'rgba(14, 116, 224, 0.36)' : 'rgba(98, 199, 255, 0.48)')
        wakeGrad.addColorStop(0.55, light ? 'rgba(59, 130, 246, 0.14)' : 'rgba(58, 165, 255, 0.22)')
        wakeGrad.addColorStop(1, 'rgba(21, 148, 255, 0)')
        ctx.beginPath()
        ctx.moveTo(wakeHead.x, wakeHead.y)
        ctx.lineTo(wakeTail.x, wakeTail.y)
        ctx.strokeStyle = wakeGrad
        ctx.lineWidth = 1.8
        ctx.stroke()

        // Local subtle prism halo around the leading crystal face
        const center = isoPoint(ax, ay, s - halfL * 0.35, b.lane, 2)
        const glowGrad = ctx.createRadialGradient(center.x, center.y, 4, center.x, center.y, 110)
        glowGrad.addColorStop(0, light ? 'rgba(19, 140, 255, 0.16)' : 'rgba(58, 165, 255, 0.3)')
        glowGrad.addColorStop(0.55, light ? 'rgba(59, 130, 246, 0.06)' : 'rgba(21, 148, 255, 0.1)')
        glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = glowGrad
        ctx.beginPath()
        ctx.arc(center.x, center.y, 110, 0, Math.PI * 2)
        ctx.fill()

        // Right/Long side extruded wall
        tracePoly(ctx, [tFR, tBR, bBR, bFR])
        const sideGrad = ctx.createLinearGradient(tFR.x, tFR.y, tBR.x, tBR.y)
        if (light) {
          sideGrad.addColorStop(0, 'rgba(37, 99, 235, 0.56)')
          sideGrad.addColorStop(0.55, 'rgba(59, 130, 246, 0.28)')
          sideGrad.addColorStop(1, 'rgba(59, 130, 246, 0.04)')
        } else {
          sideGrad.addColorStop(0, 'rgba(19, 140, 255, 0.65)')
          sideGrad.addColorStop(0.55, 'rgba(14, 74, 155, 0.34)')
          sideGrad.addColorStop(1, 'rgba(8, 24, 58, 0.06)')
        }
        ctx.fillStyle = sideGrad
        ctx.fill()

        // Leading cap face (brightly illuminated front crystal edge moving down-left)
        tracePoly(ctx, [tFL, tFR, bFR, bFL])
        const capGrad = ctx.createLinearGradient(tFL.x, tFL.y, bFR.x, bFR.y)
        if (light) {
          if (b.hue === 'indigo') {
            capGrad.addColorStop(0, 'rgba(129, 140, 248, 0.94)')
            capGrad.addColorStop(0.55, 'rgba(79, 70, 229, 0.88)')
            capGrad.addColorStop(1, 'rgba(49, 46, 129, 0.78)')
          } else {
            capGrad.addColorStop(0, 'rgba(125, 211, 252, 0.95)')
            capGrad.addColorStop(0.5, 'rgba(14, 116, 224, 0.9)')
            capGrad.addColorStop(1, 'rgba(29, 78, 216, 0.8)')
          }
        } else if (b.hue === 'indigo') {
          capGrad.addColorStop(0, 'rgba(165, 196, 255, 0.95)')
          capGrad.addColorStop(0.55, 'rgba(79, 118, 255, 0.85)')
          capGrad.addColorStop(1, 'rgba(30, 58, 138, 0.72)')
        } else if (b.hue === 'cyan') {
          capGrad.addColorStop(0, 'rgba(214, 244, 255, 0.96)')
          capGrad.addColorStop(0.5, 'rgba(58, 165, 255, 0.9)')
          capGrad.addColorStop(1, 'rgba(19, 98, 214, 0.75)')
        } else {
          capGrad.addColorStop(0, 'rgba(182, 232, 255, 0.94)')
          capGrad.addColorStop(0.5, 'rgba(21, 148, 255, 0.88)')
          capGrad.addColorStop(1, 'rgba(15, 62, 168, 0.74)')
        }
        ctx.fillStyle = capGrad
        ctx.fill()

        // Top glossy receding surface
        tracePoly(ctx, [tFL, tBL, tBR, tFR])
        const topGrad = ctx.createLinearGradient(tFL.x, tFL.y, tBL.x, tBL.y)
        if (light) {
          topGrad.addColorStop(0, 'rgba(96, 165, 250, 0.68)')
          topGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.36)')
          topGrad.addColorStop(0.8, 'rgba(99, 102, 241, 0.12)')
          topGrad.addColorStop(1, 'rgba(19, 140, 255, 0.02)')
        } else {
          topGrad.addColorStop(0, 'rgba(128, 212, 255, 0.78)')
          topGrad.addColorStop(0.35, 'rgba(36, 152, 255, 0.42)')
          topGrad.addColorStop(0.8, 'rgba(56, 98, 214, 0.14)')
          topGrad.addColorStop(1, 'rgba(10, 22, 54, 0.02)')
        }
        ctx.fillStyle = topGrad
        ctx.fill()

        // Crisp specular highlight rim along the leading bevel corners
        ctx.beginPath()
        ctx.moveTo(bFL.x, bFL.y)
        ctx.lineTo(tFL.x, tFL.y)
        ctx.lineTo(tFR.x, tFR.y)
        ctx.lineTo(bFR.x, bFR.y)
        ctx.strokeStyle = light ? 'rgba(255, 255, 255, 0.85)' : 'rgba(210, 245, 255, 0.7)'
        ctx.lineWidth = 1.15
        ctx.stroke()

        // Top ridge highlight fading toward the back
        const ridgeGrad = ctx.createLinearGradient(tFL.x, tFL.y, tBL.x, tBL.y)
        ridgeGrad.addColorStop(0, light ? 'rgba(255, 255, 255, 0.72)' : 'rgba(220, 246, 255, 0.7)')
        ridgeGrad.addColorStop(0.6, light ? 'rgba(59, 130, 246, 0.24)' : 'rgba(98, 199, 255, 0.2)')
        ridgeGrad.addColorStop(1, 'rgba(98, 199, 255, 0)')
        ctx.beginPath()
        ctx.moveTo(tFL.x, tFL.y)
        ctx.lineTo(tBL.x, tBL.y)
        ctx.moveTo(tFR.x, tFR.y)
        ctx.lineTo(tBR.x, tBR.y)
        ctx.strokeStyle = ridgeGrad
        ctx.lineWidth = 0.9
        ctx.stroke()

        ctx.restore()
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry ? entry.isIntersecting : true
        if (inView) lastTime = performance.now()
      },
      { threshold: 0.02 },
    )
    observer.observe(canvas)
    resize()
    window.addEventListener('resize', resize)

    if (prefersReduced) {
      drawFrame(0)
    } else {
      const tick = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.06)
        lastTime = now
        if (inView) drawFrame(dt)
        rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55 sm:opacity-100"
      style={{
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 26%, #000 50%)',
        maskImage:
          'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 26%, #000 50%)',
      }}
    />
  )
}
