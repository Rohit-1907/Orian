import { useEffect, useRef } from 'react'
import { createShatterMesh } from './shatterMesh.js'

const FOCAL = 920
const CRACK_DURATION = 145
const MAX_DURATION = 1900

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3)
}

function expandPolygon(pts, amount) {
  let cx = 0
  let cy = 0
  for (const p of pts) {
    cx += p.x
    cy += p.y
  }
  cx /= pts.length
  cy /= pts.length
  return pts.map((p) => {
    const dx = p.x - cx
    const dy = p.y - cy
    const len = Math.hypot(dx, dy) || 1
    return { x: p.x + (dx / len) * amount, y: p.y + (dy / len) * amount }
  })
}

function tracePoly(ctx, pts) {
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y)
  }
  ctx.closePath()
}

function drawTexturedTriangle(ctx, img, dpr, s0, s1, s2, d0, d1, d2) {
  // Expand destination triangle by 0.35px from centroid to avoid internal quad diagonal seams
  const dcx = (d0.x + d1.x + d2.x) / 3
  const dcy = (d0.y + d1.y + d2.y) / 3
  const nudge = (p) => {
    const dx = p.x - dcx
    const dy = p.y - dcy
    const len = Math.hypot(dx, dy) || 1
    return { x: p.x + (dx / len) * 0.35, y: p.y + (dy / len) * 0.35 }
  }
  const p0 = nudge(d0)
  const p1 = nudge(d1)
  const p2 = nudge(d2)

  // Source coordinates in snapshot canvas pixel space
  const sx0 = s0.x * dpr
  const sy0 = s0.y * dpr
  const sx1 = s1.x * dpr
  const sy1 = s1.y * dpr
  const sx2 = s2.x * dpr
  const sy2 = s2.y * dpr

  const s1x = sx1 - sx0
  const s1y = sy1 - sy0
  const s2x = sx2 - sx0
  const s2y = sy2 - sy0
  const det = s1x * s2y - s1y * s2x
  if (Math.abs(det) < 1e-3) return

  const d1x = p1.x - p0.x
  const d1y = p1.y - p0.y
  const d2x = p2.x - p0.x
  const d2y = p2.y - p0.y

  const a = (d1x * s2y - d2x * s1y) / det
  const b = (d1y * s2y - d2y * s1y) / det
  const c = (d2x * s1x - d1x * s2x) / det
  const d = (d2y * s1x - d1y * s2x) / det
  const e = p0.x - a * sx0 - c * sy0
  const f = p0.y - b * sx0 - d * sy0

  // Bounding rect in source canvas pixels to sample only the tiny shard patch
  const minSx = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)) - 2)
  const minSy = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)) - 2)
  const maxSx = Math.min(img.width, Math.ceil(Math.max(sx0, sx1, sx2)) + 2)
  const maxSy = Math.min(img.height, Math.ceil(Math.max(sy0, sy1, sy2)) + 2)
  const sw = maxSx - minSx
  const sh = maxSy - minSy
  if (sw <= 0 || sh <= 0) return

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(p0.x, p0.y)
  ctx.lineTo(p1.x, p1.y)
  ctx.lineTo(p2.x, p2.y)
  ctx.closePath()
  ctx.clip()

  ctx.transform(a, b, c, d, e, f)
  ctx.drawImage(img, minSx, minSy, sw, sh, minSx, minSy, sw, sh)
  ctx.restore()
}

export default function GlassBreakOverlay({ snapshot, originX, originY, onComplete }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !snapshot) {
      onComplete?.()
      return
    }

    const { canvas: snapCanvas, width, height, dpr } = snapshot
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)

    const ctx = canvas.getContext('2d')
    const mesh = createShatterMesh({ width, height, originX, originY })

    let rafId = 0
    let finished = false
    const startTime = performance.now()

    const done = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(rafId)
      onComplete?.()
    }

    const renderFrame = (now) => {
      const t = now - startTime
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Subtle damped impact recoil on intact glass right when shattering kicks off
      let shakeX = 0
      let shakeY = 0
      if (t >= CRACK_DURATION && t < CRACK_DURATION + 140) {
        const p = (t - CRACK_DURATION) / 140
        const amp = (1 - p) * 2.8
        shakeX = Math.sin(t * 0.22) * amp
        shakeY = Math.cos(t * 0.29) * amp
      }

      // 1. Intact phase vs partially-shattered intact sheet
      const crackProgress = easeOutCubic(Math.min(1, t / CRACK_DURATION))
      const crackR = crackProgress * mesh.maxR
      const intactShards = []
      const detachedShards = []

      for (const s of mesh.shards) {
        if (t < s.detachTime) intactShards.push(s)
        else detachedShards.push(s)
      }

      if (intactShards.length > 0) {
        ctx.save()
        ctx.translate(shakeX, shakeY)

        if (detachedShards.length === 0) {
          // Completely intact sheet: draw full snapshot directly with zero seams
          ctx.drawImage(snapCanvas, 0, 0, width, height)
        } else {
          // Draw remaining intact shards with slight overlap to stay seamless
          for (const s of intactShards) {
            const pts = expandPolygon(s.origPts, 0.7)
            let minX = width
            let minY = height
            let maxX = 0
            let maxY = 0
            for (const p of pts) {
              if (p.x < minX) minX = p.x
              if (p.y < minY) minY = p.y
              if (p.x > maxX) maxX = p.x
              if (p.y > maxY) maxY = p.y
            }
            const sx = Math.max(0, Math.floor(minX * dpr) - 2)
            const sy = Math.max(0, Math.floor(minY * dpr) - 2)
            const ex = Math.min(snapCanvas.width, Math.ceil(maxX * dpr) + 2)
            const ey = Math.min(snapCanvas.height, Math.ceil(maxY * dpr) + 2)
            const sw = ex - sx
            const sh = ey - sy
            if (sw <= 0 || sh <= 0) continue

            ctx.save()
            tracePoly(ctx, pts)
            ctx.clip()
            ctx.drawImage(snapCanvas, sx, sy, sw, sh, sx / dpr, sy / dpr, sw / dpr, sh / dpr)
            ctx.restore()
          }
        }

        // Draw spiderweb fracture lines over intact glass
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        const crackAlpha = detachedShards.length === 0 ? 0.95 : Math.max(0.25, 1 - detachedShards.length / mesh.shards.length)
        // Outer dark refraction groove + inner bright white-cyan glass crack
        const drawCrackPass = (strokeStyle, lineWidth) => {
          ctx.strokeStyle = strokeStyle
          ctx.lineWidth = lineWidth
          ctx.beginPath()
          for (const seg of mesh.cracks) {
            const minD = Math.min(seg.d1, seg.d2)
            const maxD = Math.max(seg.d1, seg.d2)
            if (minD > crackR) continue
            // Skip cracks that are deep inside the already-broken hole
            const segDetachApprox = 135 + Math.pow(Math.min(1, minD / mesh.maxR), 0.85) * 320
            if (t > segDetachApprox + 45) continue

            if (maxD <= crackR) {
              ctx.moveTo(seg.x1, seg.y1)
              ctx.lineTo(seg.x2, seg.y2)
            } else {
              const frac = Math.max(0, Math.min(1, (crackR - seg.d1) / (seg.d2 - seg.d1 || 1)))
              ctx.moveTo(seg.x1, seg.y1)
              ctx.lineTo(seg.x1 + (seg.x2 - seg.x1) * frac, seg.y1 + (seg.y2 - seg.y1) * frac)
            }
          }
          ctx.stroke()
        }

        drawCrackPass(`rgba(0, 0, 0, ${0.52 * crackAlpha})`, 2.2)
        drawCrackPass(`rgba(218, 242, 255, ${0.88 * crackAlpha})`, 1.05)

        // Subtle cyan-white tension glow around impact during crack propagation
        if (t < CRACK_DURATION + 120) {
          const glowAlpha = Math.sin(Math.min(1, t / (CRACK_DURATION + 120)) * Math.PI) * 0.45
          const g = ctx.createRadialGradient(originX, originY, 0, originX, originY, 72)
          g.addColorStop(0, `rgba(255, 255, 255, ${glowAlpha})`)
          g.addColorStop(0.4, `rgba(98, 199, 255, ${glowAlpha * 0.65})`)
          g.addColorStop(1, 'rgba(21, 148, 255, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(originX, originY, 72, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      }

      // 2. Detached 3D glass shards
      const visibleDetached = []
      let anyOnScreen = false

      for (const s of detachedShards) {
        const dt = (t - s.detachTime) / 1000
        const drag = 1 - 0.16 * Math.min(dt, 1.3)
        const px = s.cx + s.vx * dt * drag
        const py = s.cy + s.vy * dt + 0.5 * s.gravity * dt * dt
        const pz = Math.max(-420, s.vz * dt)

        const rx = s.vRotX * dt
        const ry = s.vRotY * dt
        const rz = s.vRotZ * dt

        const cx = Math.cos(rx)
        const sx = Math.sin(rx)
        const cy = Math.cos(ry)
        const sy = Math.sin(ry)
        const cz = Math.cos(rz)
        const sz = Math.sin(rz)

        let minY = Infinity
        let maxY = -Infinity
        let minX = Infinity
        let maxX = -Infinity

        const projPts = s.localPts.map((lp) => {
          const x1 = lp.x * cz - lp.y * sz
          const y1 = lp.x * sz + lp.y * cz
          const x2 = x1 * cy
          const z2 = -x1 * sy
          const y3 = y1 * cx - z2 * sx
          const z3 = y1 * sx + z2 * cx
          const depth = Math.max(180, FOCAL + pz + z3)
          const scale = FOCAL / depth
          const ox = px + x2 * scale
          const oy = py + y3 * scale
          if (oy < minY) minY = oy
          if (oy > maxY) maxY = oy
          if (ox < minX) minX = ox
          if (ox > maxX) maxX = ox
          return { x: ox, y: oy }
        })

        if (minY > height + 90 || maxX < -120 || minX > width + 120) {
          continue
        }
        anyOnScreen = true

        // 3D rotated surface normal of initial (0, 0, 1)
        const nx = sy
        const ny = -cy * sx
        const nz = cy * cx

        visibleDetached.push({ shard: s, projPts, minX, minY, maxX, maxY, pz, nx, ny, nz, dt })
      }

      // Draw far shards first, near shards on top
      visibleDetached.sort((a, b) => b.pz - a.pz)

      for (const item of visibleDetached) {
        const { shard, projPts, minX, minY, maxX, maxY, nx, ny, nz, dt } = item

        // Subtle fade only near the very bottom exit / end of timeline
        const bottomFade = minY > height - 100 ? Math.max(0, 1 - (minY - (height - 100)) / 180) : 1
        const timeFade = t > MAX_DURATION - 280 ? Math.max(0, (MAX_DURATION - t) / 280) : 1
        const alpha = Math.min(bottomFade, timeFade)
        if (alpha <= 0.01) continue

        ctx.save()
        ctx.globalAlpha = alpha

        // Cast drop shadow onto revealed page beneath
        ctx.save()
        ctx.translate(7 + Math.min(18, dt * 16), 11 + Math.min(24, dt * 22))
        tracePoly(ctx, projPts)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
        ctx.fill()
        ctx.restore()

        // Textured shard triangles
        for (const [i0, i1, i2] of shard.triangles) {
          drawTexturedTriangle(
            ctx,
            snapCanvas,
            dpr,
            shard.origPts[i0],
            shard.origPts[i1],
            shard.origPts[i2],
            projPts[i0],
            projPts[i1],
            projPts[i2],
          )
        }

        // Glass specular reflection & depth shading based on 3D facet normal
        const ndotl = nx * -0.36 + ny * -0.58 + nz * 0.73
        const absNz = Math.abs(nz)
        const spec = Math.pow(Math.max(0, Math.abs(ndotl)), 4.5) * 0.82 * shard.specBias
        const fresnel = (1 - absNz) * 0.3
        const dark = absNz < 0.62 ? (0.62 - absNz) * 0.68 : 0

        tracePoly(ctx, projPts)
        if (dark > 0.03) {
          ctx.fillStyle = `rgba(3, 8, 18, ${Math.min(0.56, dark)})`
          ctx.fill()
        }

        const glare = Math.min(0.84, spec + fresnel)
        if (glare > 0.06) {
          const grad = ctx.createLinearGradient(minX, minY, maxX, maxY)
          grad.addColorStop(0, `rgba(245, 252, 255, ${glare})`)
          grad.addColorStop(0.55, `rgba(140, 215, 255, ${glare * 0.45})`)
          grad.addColorStop(1, `rgba(255, 255, 255, ${glare * 0.15})`)
          ctx.fillStyle = grad
          ctx.fill()
        }

        // Crisp refractive bevel edge
        ctx.strokeStyle = `rgba(220, 244, 255, ${0.38 + Math.min(0.55, glare * 0.8)})`
        ctx.lineWidth = 1.15
        ctx.stroke()

        ctx.restore()
      }

      // 3. Impact starburst & micro-splinters (triggers right as center breaks open)
      if (t >= CRACK_DURATION - 15) {
        const bt = t - (CRACK_DURATION - 15)
        if (bt < 260) {
          const flare = bt < 45 ? bt / 45 : 1 - (bt - 45) / 215
          const radius = 34 + easeOutCubic(Math.min(1, bt / 260)) * 74
          ctx.save()
          const bg = ctx.createRadialGradient(originX, originY, 0, originX, originY, radius)
          bg.addColorStop(0, `rgba(255, 255, 255, ${flare * 0.92})`)
          bg.addColorStop(0.28, `rgba(110, 210, 255, ${flare * 0.65})`)
          bg.addColorStop(1, 'rgba(21, 148, 255, 0)')
          ctx.fillStyle = bg
          ctx.beginPath()
          ctx.arc(originX, originY, radius, 0, Math.PI * 2)
          ctx.fill()

          // Sharp starburst spikes
          ctx.translate(originX, originY)
          ctx.strokeStyle = `rgba(255, 255, 255, ${flare * 0.85})`
          ctx.lineWidth = 1.4
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 + 0.15
            const len = radius * (i % 2 === 0 ? 1.15 : 0.72)
            ctx.beginPath()
            ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4)
            ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len)
            ctx.stroke()
          }
          ctx.restore()
        }

        // Flying micro-splinters
        const bSec = bt / 1000
        for (const sp of mesh.microSplinters) {
          if (bt > sp.life) continue
          anyOnScreen = true
          const sx = sp.x + sp.vx * bSec
          const sy = sp.y + sp.vy * bSec + 0.5 * 1450 * bSec * bSec
          if (sy > height + 30) continue
          const fade = Math.max(0, 1 - bt / sp.life)
          const rot = sp.rot + sp.vRot * bSec

          ctx.save()
          ctx.globalAlpha = fade * 0.92
          ctx.translate(sx, sy)
          ctx.rotate(rot)
          ctx.fillStyle = sp.hue
          ctx.beginPath()
          ctx.moveTo(0, -sp.size)
          ctx.lineTo(sp.size * 0.65, sp.size * 0.45)
          ctx.lineTo(-sp.size * 0.55, sp.size * 0.75)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }

      if (t >= MAX_DURATION || (intactShards.length === 0 && !anyOnScreen && t > 650)) {
        done()
        return
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => cancelAnimationFrame(rafId)
  }, [snapshot, originX, originY, onComplete])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-screen w-screen"
    />
  )
}
