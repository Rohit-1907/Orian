/**
 * Generates a polar-Voronoi spiderweb fracture mesh centered at the click origin,
 * complete with radial/concentric crack segments, 3D glass shard rigid-body parameters,
 * and impact micro-splinter particles.
 */

function randRange(min, max) {
  return min + Math.random() * (max - min)
}

function polygonCentroid(pts) {
  let sx = 0
  let sy = 0
  for (const p of pts) {
    sx += p.x
    sy += p.y
  }
  return { x: sx / pts.length, y: sy / pts.length }
}

function polygonArea(pts) {
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i]
    const p2 = pts[(i + 1) % pts.length]
    a += p1.x * p2.y - p2.x * p1.y
  }
  return Math.abs(a) * 0.5
}

/**
 * Clips a polygon against the viewport [0, width] x [0, height] using
 * Sutherland-Hodgman so shards never draw off-screen phantom triangles.
 */
function clipPolygonToViewport(pts, width, height) {
  const clipEdge = (poly, inside, intersect) => {
    if (poly.length === 0) return []
    const out = []
    let prev = poly[poly.length - 1]
    let prevIn = inside(prev)
    for (const curr of poly) {
      const currIn = inside(curr)
      if (currIn) {
        if (!prevIn) out.push(intersect(prev, curr))
        out.push(curr)
      } else if (prevIn) {
        out.push(intersect(prev, curr))
      }
      prev = curr
      prevIn = currIn
    }
    return out
  }

  let res = pts
  // Left x >= 0
  res = clipEdge(
    res,
    (p) => p.x >= -1,
    (a, b) => {
      const t = (-1 - a.x) / (b.x - a.x || 1e-6)
      return { x: -1, y: a.y + t * (b.y - a.y) }
    },
  )
  // Right x <= width + 1
  res = clipEdge(
    res,
    (p) => p.x <= width + 1,
    (a, b) => {
      const t = (width + 1 - a.x) / (b.x - a.x || 1e-6)
      return { x: width + 1, y: a.y + t * (b.y - a.y) }
    },
  )
  // Top y >= -1
  res = clipEdge(
    res,
    (p) => p.y >= -1,
    (a, b) => {
      const t = (-1 - a.y) / (b.y - a.y || 1e-6)
      return { x: a.x + t * (b.x - a.x), y: -1 }
    },
  )
  // Bottom y <= height + 1
  res = clipEdge(
    res,
    (p) => p.y <= height + 1,
    (a, b) => {
      const t = (height + 1 - a.y) / (b.y - a.y || 1e-6)
      return { x: a.x + t * (b.x - a.x), y: height + 1 }
    },
  )
  return res
}

function buildShard(pts, originX, originY, maxR, ringIndex) {
  const clipped = clipPolygonToViewport(pts, pts._vw, pts._vh)
  if (clipped.length < 3) return null
  const area = polygonArea(clipped)
  if (area < 14) return null

  const c = polygonCentroid(clipped)
  const dx = c.x - originX
  const dy = c.y - originY
  const dist = Math.hypot(dx, dy)
  const normDist = Math.min(1, dist / Math.max(1, maxR))
  const angle = Math.atan2(dy, dx)

  // Local coordinates relative to shard centroid for crisp 3D rotation
  const localPts = clipped.map((p) => ({ x: p.x - c.x, y: p.y - c.y }))

  // Fan triangulation from vertex 0 works for every convex clipped polygon
  const triangles = []
  for (let i = 1; i < clipped.length - 1; i++) {
    triangles.push([0, i, i + 1])
  }

  // Detachment shockwave expands from impact center outward
  const detachTime = 135 + Math.pow(normDist, 0.85) * 320 + randRange(-22, 42)

  // Blast impulse: inner shards explode faster; larger outer shards drop heavily
  const sizeFactor = Math.max(0.45, Math.min(1.4, 1400 / (area + 400)))
  const burstSpeed = (160 + (1 - normDist) * 280) * randRange(0.75, 1.3)
  const vx = Math.cos(angle) * burstSpeed + randRange(-55, 55)
  const vy = Math.sin(angle) * burstSpeed * 0.72 - randRange(40, 170) * (1 - normDist * 0.5)
  const vz = randRange(-260, 220) * (0.6 + (1 - normDist) * 0.5)

  // 3D angular tumble rates (rad/s)
  const spinScale = (0.85 + sizeFactor * 0.85) * randRange(0.75, 1.3)
  const vRotX = (Math.random() < 0.5 ? -1 : 1) * randRange(2.4, 6.2) * spinScale
  const vRotY = (Math.random() < 0.5 ? -1 : 1) * randRange(2.4, 6.4) * spinScale
  const vRotZ = (Math.random() < 0.5 ? -1 : 1) * randRange(1.2, 4.2) * spinScale

  return {
    origPts: clipped,
    localPts,
    triangles,
    cx: c.x,
    cy: c.y,
    dist,
    normDist,
    ringIndex,
    detachTime,
    vx,
    vy,
    vz,
    vRotX,
    vRotY,
    vRotZ,
    gravity: randRange(1750, 2350),
    specBias: randRange(0.75, 1.2),
  }
}

export function createShatterMesh({ width, height, originX, originY }) {
  const maxR =
    Math.max(
      Math.hypot(originX, originY),
      Math.hypot(width - originX, originY),
      Math.hypot(originX, height - originY),
      Math.hypot(width - originX, height - originY),
    ) + 48

  const numRays = 18
  const baseAngles = []
  for (let i = 0; i < numRays; i++) {
    const base = (i / numRays) * Math.PI * 2
    baseAngles.push(base + randRange(-0.085, 0.085))
  }

  // Accelerating ring radii: tiny splinters near impact, large outer plates
  const ringRadii = [0]
  let r = 24
  let step = 30
  while (r < maxR + 120) {
    ringRadii.push(r)
    step *= 1.36
    r += step
  }
  ringRadii.push(r)

  // Build jittered polar grid vertices
  const grid = []
  for (let k = 0; k < ringRadii.length; k++) {
    const rad = ringRadii[k]
    const prevRad = k > 0 ? ringRadii[k - 1] : 0
    const nextRad = k < ringRadii.length - 1 ? ringRadii[k + 1] : rad * 1.3
    const band = Math.min(rad - prevRad, nextRad - rad)
    const ringPts = []
    for (let i = 0; i < numRays; i++) {
      if (k === 0) {
        ringPts.push({ x: originX, y: originY, dist: 0 })
      } else {
        const angJitter = randRange(-0.075, 0.075)
        const radJitter = randRange(-0.18, 0.18) * band
        const rr = Math.max(8, rad + radJitter)
        const a = baseAngles[i] + angJitter
        ringPts.push({
          x: originX + Math.cos(a) * rr,
          y: originY + Math.sin(a) * rr,
          dist: rr,
        })
      }
    }
    grid.push(ringPts)
  }

  const shards = []
  const cracks = []

  const tag = (pts) => {
    pts._vw = width
    pts._vh = height
    return pts
  }

  // Record primary radial and concentric crack segments for Phase 1 animation
  for (let i = 0; i < numRays; i++) {
    for (let k = 0; k < grid.length - 1; k++) {
      const a = grid[k][i]
      const b = grid[k + 1][i]
      cracks.push({
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        d1: a.dist,
        d2: b.dist,
        kind: 'radial',
      })
    }
  }

  for (let k = 1; k < grid.length - 1; k++) {
    for (let i = 0; i < numRays; i++) {
      const ni = (i + 1) % numRays
      const a = grid[k][i]
      const b = grid[k][ni]
      cracks.push({
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        d1: a.dist,
        d2: b.dist,
        kind: 'ring',
      })
    }
  }

  // Inner ring: triangular wedges around click point
  for (let i = 0; i < numRays; i++) {
    const ni = (i + 1) % numRays
    const s = buildShard(tag([grid[0][i], grid[1][i], grid[1][ni]]), originX, originY, maxR, 0)
    if (s) shards.push(s)
  }

  // Outer rings: split ~75% of quads diagonally into sharp triangles, keep ~25% as angular quads
  for (let k = 1; k < grid.length - 1; k++) {
    for (let i = 0; i < numRays; i++) {
      const ni = (i + 1) % numRays
      const p0 = grid[k][i]
      const p1 = grid[k][ni]
      const p2 = grid[k + 1][ni]
      const p3 = grid[k + 1][i]

      if (Math.random() < 0.78) {
        if (Math.random() < 0.5) {
          cracks.push({ x1: p0.x, y1: p0.y, x2: p2.x, y2: p2.y, d1: p0.dist, d2: p2.dist, kind: 'diag' })
          const s1 = buildShard(tag([p0, p1, p2]), originX, originY, maxR, k)
          const s2 = buildShard(tag([p0, p2, p3]), originX, originY, maxR, k)
          if (s1) shards.push(s1)
          if (s2) shards.push(s2)
        } else {
          cracks.push({ x1: p1.x, y1: p1.y, x2: p3.x, y2: p3.y, d1: p1.dist, d2: p3.dist, kind: 'diag' })
          const s1 = buildShard(tag([p0, p1, p3]), originX, originY, maxR, k)
          const s2 = buildShard(tag([p1, p2, p3]), originX, originY, maxR, k)
          if (s1) shards.push(s1)
          if (s2) shards.push(s2)
        }
      } else {
        const sq = buildShard(tag([p0, p1, p2, p3]), originX, originY, maxR, k)
        if (sq) shards.push(sq)
      }
    }
  }

  // Impact micro-splinters & spark debris bursting right at click point
  const microSplinters = Array.from({ length: 46 }, () => {
    const a = randRange(0, Math.PI * 2)
    const speed = randRange(220, 780)
    return {
      x: originX + Math.cos(a) * randRange(0, 12),
      y: originY + Math.sin(a) * randRange(0, 12),
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - randRange(40, 220),
      size: randRange(2, 7.5),
      rot: randRange(0, Math.PI * 2),
      vRot: randRange(-14, 14),
      life: randRange(450, 980),
      hue: Math.random() < 0.38 ? '#8bd7ff' : '#ffffff',
    }
  })

  return { shards, cracks, microSplinters, maxR }
}
