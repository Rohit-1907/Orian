/**
 * Captures the currently visible viewport inside `#root` onto an offscreen canvas
 * so the glass shatter transition breaks the exact live pixels on screen.
 */

function splitTopLevel(str, sep = ',') {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (ch === sep && depth === 0) {
      parts.push(str.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = str.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

function parseColorStops(tokens, totalLen) {
  const stops = []
  tokens.forEach((raw) => {
    // Match trailing percentage or px position if present
    const m = raw.match(/^(.*?)(\s+(-?[\d.]+)(%|px))?$/)
    if (!m) return
    const color = (m[1] || '').trim()
    if (!color) return
    let pos = null
    if (m[3] !== undefined) {
      const val = parseFloat(m[3])
      pos = m[4] === '%' ? val / 100 : totalLen > 0 ? val / totalLen : 0
    }
    stops.push({ color, pos })
  })
  if (stops.length === 0) return []
  if (stops[0].pos === null) stops[0].pos = 0
  if (stops[stops.length - 1].pos === null) stops[stops.length - 1].pos = 1

  let lastDefined = 0
  for (let i = 1; i < stops.length; i++) {
    if (stops[i].pos !== null) {
      const span = i - lastDefined
      if (span > 1) {
        const startP = stops[lastDefined].pos
        const endP = stops[i].pos
        for (let k = 1; k < span; k++) {
          stops[lastDefined + k].pos = startP + ((endP - startP) * k) / span
        }
      }
      lastDefined = i
    }
  }
  return stops.map((s) => ({
    color: s.color,
    pos: Math.max(0, Math.min(1, s.pos ?? 0)),
  }))
}

function parseLinearGradient(expr, x, y, w, h, ctx) {
  const inner = expr.slice(expr.indexOf('(') + 1, expr.lastIndexOf(')'))
  const tokens = splitTopLevel(inner)
  if (tokens.length < 2) return null

  let angleDeg = 180 // default: to bottom
  let stopStartIdx = 0
  const first = tokens[0].toLowerCase()
  if (first.endsWith('deg')) {
    angleDeg = parseFloat(first)
    stopStartIdx = 1
  } else if (first.endsWith('rad')) {
    angleDeg = (parseFloat(first) * 180) / Math.PI
    stopStartIdx = 1
  } else if (first.startsWith('to ')) {
    const dir = first.slice(3).trim()
    const map = {
      top: 0,
      right: 90,
      bottom: 180,
      left: 270,
      'top right': 45,
      'right top': 45,
      'bottom right': 135,
      'right bottom': 135,
      'bottom left': 225,
      'left bottom': 225,
      'top left': 315,
      'left top': 315,
    }
    angleDeg = map[dir] ?? 180
    stopStartIdx = 1
  }

  const rad = ((angleDeg - 90) * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const halfLen = (Math.abs(w * cos) + Math.abs(h * sin)) / 2
  const cx = x + w / 2
  const cy = y + h / 2
  const grad = ctx.createLinearGradient(
    cx - cos * halfLen,
    cy - sin * halfLen,
    cx + cos * halfLen,
    cy + sin * halfLen,
  )
  const stops = parseColorStops(tokens.slice(stopStartIdx), halfLen * 2)
  for (const s of stops) {
    try {
      grad.addColorStop(s.pos, s.color)
    } catch {
      /* ignore invalid stop */
    }
  }
  return grad
}

function parseRadialGradient(expr, x, y, w, h, ctx) {
  const inner = expr.slice(expr.indexOf('(') + 1, expr.lastIndexOf(')'))
  const tokens = splitTopLevel(inner)
  if (tokens.length < 2) return null

  let stopStartIdx = 0
  let cx = x + w / 2
  let cy = y + h / 2
  let explicitR = null
  const first = tokens[0].toLowerCase()
  const looksLikeConfig =
    first.includes('circle') ||
    first.includes('ellipse') ||
    first.includes('at ') ||
    first.includes('closest-') ||
    first.includes('farthest-') ||
    /^\s*[\d.]+(px|%)/.test(first)
  if (looksLikeConfig) {
    stopStartIdx = 1
    const sizePart = first.split(/\bat\b/)[0].trim()
    const pxMatch = sizePart.match(/([\d.]+)px/)
    if (pxMatch) {
      explicitR = parseFloat(pxMatch[1])
    } else if (sizePart.includes('%')) {
      const pctMatch = sizePart.match(/([\d.]+)%/)
      if (pctMatch) explicitR = (parseFloat(pctMatch[1]) / 100) * Math.max(w, h)
    }

    const atMatch = first.match(/at\s+([^\s]+)(?:\s+([^\s]+))?/)
    if (atMatch) {
      const parseCoord = (v, size) => {
        if (!v) return size / 2
        if (v === 'left' || v === 'top') return 0
        if (v === 'center') return size / 2
        if (v === 'right' || v === 'bottom') return size
        if (v.endsWith('%')) return (parseFloat(v) / 100) * size
        if (v.endsWith('px')) return parseFloat(v)
        return size / 2
      }
      cx = x + parseCoord(atMatch[1], w)
      cy = y + parseCoord(atMatch[2] || 'center', h)
    }

    if (explicitR === null) {
      const dxMin = Math.min(Math.abs(cx - x), Math.abs(x + w - cx))
      const dyMin = Math.min(Math.abs(cy - y), Math.abs(y + h - cy))
      const dxMax = Math.max(Math.abs(cx - x), Math.abs(x + w - cx))
      const dyMax = Math.max(Math.abs(cy - y), Math.abs(y + h - cy))
      if (sizePart.includes('closest-side')) explicitR = Math.min(dxMin, dyMin)
      else if (sizePart.includes('farthest-side')) explicitR = Math.max(dxMax, dyMax)
      else if (sizePart.includes('closest-corner')) explicitR = Math.hypot(dxMin, dyMin)
      else if (sizePart.includes('farthest-corner')) explicitR = Math.hypot(dxMax, dyMax)
    }
  }

  const r = explicitR !== null ? explicitR : Math.max(w, h) * 0.65
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, r))
  const stops = parseColorStops(tokens.slice(stopStartIdx), r)
  for (const s of stops) {
    try {
      grad.addColorStop(s.pos, s.color)
    } catch {
      /* ignore */
    }
  }
  return grad
}

function roundedPath(ctx, x, y, w, h, radii) {
  const maxR = Math.min(w, h) / 2
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(maxR, r || 0)))
  ctx.beginPath()
  ctx.moveTo(x + tl, y)
  ctx.lineTo(x + w - tr, y)
  if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr)
  else ctx.lineTo(x + w, y)
  ctx.lineTo(x + w, y + h - br)
  if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h)
  else ctx.lineTo(x + w, y + h)
  ctx.lineTo(x + bl, y + h)
  if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl)
  else ctx.lineTo(x, y + h)
  ctx.lineTo(x, y + tl)
  if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y)
  else ctx.lineTo(x, y)
  ctx.closePath()
}

function parseBoxShadows(shadowStr) {
  if (!shadowStr || shadowStr === 'none') return []
  return splitTopLevel(shadowStr).map((part) => {
    const inset = /\binset\b/i.test(part)
    const cleaned = part.replace(/\binset\b/gi, '').trim()
    const colorMatch = cleaned.match(/^(rgba?\([^)]+\)|hsla?\([^)]+\)|#[0-9a-f]+|[a-z]+)\s+(.*)$/i)
    let color = 'rgba(0,0,0,0.3)'
    let numsStr = cleaned
    if (colorMatch) {
      color = colorMatch[1]
      numsStr = colorMatch[2]
    } else {
      const endColor = cleaned.match(/^(.*?)\s+(rgba?\([^)]+\)|hsla?\([^)]+\)|#[0-9a-f]+)$/i)
      if (endColor) {
        numsStr = endColor[1]
        color = endColor[2]
      }
    }
    const nums = numsStr
      .trim()
      .split(/\s+/)
      .map((v) => parseFloat(v) || 0)
    return {
      inset,
      color,
      ox: nums[0] || 0,
      oy: nums[1] || 0,
      blur: nums[2] || 0,
      spread: nums[3] || 0,
    }
  })
}

function extractLinesForTextNode(textNode) {
  const text = textNode.nodeValue
  if (!text || !text.trim()) return []
  const range = document.createRange()
  range.selectNodeContents(textNode)
  const fullRects = Array.from(range.getClientRects()).filter((r) => r.width > 0.2 && r.height > 0.2)
  if (fullRects.length === 0) return []

  if (fullRects.length === 1) {
    const clean = text.replace(/\s+/g, ' ').trim()
    if (!clean) return []
    return [{ text: clean, rect: fullRects[0] }]
  }

  // Group characters into lines based on clientRect top coordinate
  const lines = []
  let start = 0
  const len = text.length
  while (start < len) {
    // Skip leading whitespace that produces no width
    while (start < len && /\s/.test(text[start])) {
      range.setStart(textNode, start)
      range.setEnd(textNode, start + 1)
      if (range.getClientRects().length > 0) break
      start++
    }
    if (start >= len) break

    let lo = start + 1
    let hi = len
    let bestEnd = start + 1
    let bestRect = null

    range.setStart(textNode, start)
    range.setEnd(textNode, start + 1)
    const firstR = range.getClientRects()[0]
    if (!firstR) {
      start++
      continue
    }
    const lineTop = firstR.top

    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      range.setStart(textNode, start)
      range.setEnd(textNode, mid)
      const rs = Array.from(range.getClientRects()).filter((r) => r.width > 0.1)
      const sameLine = rs.length <= 1 && (!rs[0] || Math.abs(rs[0].top - lineTop) < firstR.height * 0.6)
      if (sameLine) {
        bestEnd = mid
        bestRect = rs[0] || firstR
        lo = mid + 1
      } else {
        hi = mid - 1
      }
    }

    const slice = text.slice(start, bestEnd).replace(/\s+/g, ' ').trim()
    if (slice && bestRect) {
      lines.push({ text: slice, rect: bestRect })
    }
    start = bestEnd
  }
  return lines
}

function applyTextTransform(str, transform) {
  if (transform === 'uppercase') return str.toUpperCase()
  if (transform === 'lowercase') return str.toLowerCase()
  if (transform === 'capitalize') {
    return str.replace(/\b\w/g, (c) => c.toUpperCase())
  }
  return str
}

function serializeSvgToDataUrl(svgEl, color) {
  const rect = svgEl.getBoundingClientRect()
  const clone = svgEl.cloneNode(true)
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(rect.width))
  clone.setAttribute('height', String(rect.height))
  clone.style.color = color
  const walk = (node) => {
    if (node.nodeType !== 1) return
    if (node.getAttribute('stroke') === 'currentColor') node.setAttribute('stroke', color)
    if (node.getAttribute('fill') === 'currentColor') node.setAttribute('fill', color)
    for (const child of node.children) walk(child)
  }
  walk(clone)
  const xml = new XMLSerializer().serializeToString(clone)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`
}

export async function captureViewportToCanvas() {
  const width = window.innerWidth
  const height = window.innerHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  let ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)

  const rootStyle = getComputedStyle(document.body)
  ctx.fillStyle = rootStyle.backgroundColor && rootStyle.backgroundColor !== 'rgba(0, 0, 0, 0)'
    ? rootStyle.backgroundColor
    : '#000000'
  ctx.fillRect(0, 0, width, height)

  const rootEl = document.getElementById('root') || document.body
  const pendingImages = []
  const svgImageMap = new Map()

  // Collect inline SVGs to decode in parallel
  const svgs = rootEl.querySelectorAll('svg')
  svgs.forEach((svg) => {
    if (svg.closest('[data-glass-ignore="true"]')) return
    const r = svg.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return
    if (r.bottom < -40 || r.top > height + 40 || r.right < -40 || r.left > width + 40) return
    const cs = getComputedStyle(svg)
    const url = serializeSvgToDataUrl(svg, cs.color || '#ffffff')
    const p = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        svgImageMap.set(svg, img)
        resolve()
      }
      img.onerror = () => resolve()
      img.src = url
    })
    pendingImages.push(p)
  })

  if (pendingImages.length > 0) {
    await Promise.race([
      Promise.all(pendingImages),
      new Promise((resolve) => setTimeout(resolve, 60)),
    ])
  }

  const drawBackgroundLayers = (el, cs, x, y, w, h, radii) => {
    const bgColor = cs.backgroundColor
    const hasBgColor = bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent'
    const bgImg = cs.backgroundImage
    const hasBgImg = bgImg && bgImg !== 'none'
    const shadows = parseBoxShadows(cs.boxShadow).filter((s) => !s.inset)

    if (shadows.length > 0) {
      for (const sh of shadows) {
        ctx.save()
        roundedPath(ctx, x - sh.spread, y - sh.spread, w + sh.spread * 2, h + sh.spread * 2, radii)
        ctx.shadowColor = sh.color
        ctx.shadowBlur = sh.blur
        ctx.shadowOffsetX = sh.ox
        ctx.shadowOffsetY = sh.oy
        ctx.fillStyle = hasBgColor ? bgColor : 'rgba(0,0,0,0.01)'
        ctx.fill()
        ctx.restore()
      }
    }

    if (hasBgColor) {
      ctx.save()
      roundedPath(ctx, x, y, w, h, radii)
      ctx.fillStyle = bgColor
      ctx.fill()
      ctx.restore()
    }

    if (hasBgImg && cs.webkitBackgroundClip !== 'text' && cs.backgroundClip !== 'text') {
      const layers = splitTopLevel(bgImg)
      const sizes = splitTopLevel(cs.backgroundSize || 'auto')
      const repeat = cs.backgroundRepeat || 'repeat'

      ctx.save()
      roundedPath(ctx, x, y, w, h, radii)
      ctx.clip()

      // CSS draws background layers from bottom (last) to top (first)
      for (let idx = layers.length - 1; idx >= 0; idx--) {
        const layer = layers[idx]
        const sizeStr = sizes[idx % sizes.length] || 'auto'
        let tileW = w
        let tileH = h
        if (sizeStr !== 'auto' && sizeStr !== 'cover' && sizeStr !== 'contain') {
          const parts = sizeStr.split(/\s+/)
          const pw = parseFloat(parts[0])
          const ph = parseFloat(parts[1] || parts[0])
          if (!Number.isNaN(pw) && pw > 0) tileW = parts[0].endsWith('%') ? (pw / 100) * w : pw
          if (!Number.isNaN(ph) && ph > 0) tileH = (parts[1] || parts[0]).endsWith('%') ? (ph / 100) * h : ph
        }

        const isTiled = (tileW < w - 1 || tileH < h - 1) && repeat !== 'no-repeat'
        if (isTiled && tileW >= 2 && tileH >= 2) {
          const patCanvas = document.createElement('canvas')
          patCanvas.width = Math.round(tileW)
          patCanvas.height = Math.round(tileH)
          const pCtx = patCanvas.getContext('2d')
          let g = null
          if (layer.startsWith('linear-gradient')) g = parseLinearGradient(layer, 0, 0, tileW, tileH, pCtx)
          else if (layer.startsWith('radial-gradient')) g = parseRadialGradient(layer, 0, 0, tileW, tileH, pCtx)
          if (g) {
            pCtx.fillStyle = g
            pCtx.fillRect(0, 0, tileW, tileH)
            const pat = ctx.createPattern(patCanvas, 'repeat')
            if (pat) {
              ctx.save()
              ctx.translate(x, y)
              ctx.fillStyle = pat
              ctx.fillRect(0, 0, w, h)
              ctx.restore()
            }
          }
        } else {
          let g = null
          if (layer.startsWith('linear-gradient')) g = parseLinearGradient(layer, x, y, w, h, ctx)
          else if (layer.startsWith('radial-gradient')) g = parseRadialGradient(layer, x, y, w, h, ctx)
          if (g) {
            ctx.fillStyle = g
            ctx.fillRect(x, y, w, h)
          }
        }
      }
      ctx.restore()
    }
  }

  const drawBorders = (cs, x, y, w, h, radii) => {
    const bt = parseFloat(cs.borderTopWidth) || 0
    const br = parseFloat(cs.borderRightWidth) || 0
    const bb = parseFloat(cs.borderBottomWidth) || 0
    const bl = parseFloat(cs.borderLeftWidth) || 0
    if (bt + br + bb + bl === 0) return

    const uniform = bt === br && br === bb && bb === bl && cs.borderTopColor === cs.borderRightColor && cs.borderTopColor === cs.borderBottomColor && cs.borderTopColor === cs.borderLeftColor
    if (uniform && bt > 0 && cs.borderTopStyle !== 'none') {
      ctx.save()
      roundedPath(ctx, x + bt / 2, y + bt / 2, Math.max(0, w - bt), Math.max(0, h - bt), radii)
      ctx.strokeStyle = cs.borderTopColor
      ctx.lineWidth = bt
      ctx.stroke()
      ctx.restore()
      return
    }

    const drawSide = (widthVal, color, x1, y1, x2, y2) => {
      if (widthVal <= 0 || !color || color === 'rgba(0, 0, 0, 0)') return
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = color
      ctx.lineWidth = widthVal
      ctx.stroke()
      ctx.restore()
    }
    if (cs.borderTopStyle !== 'none') drawSide(bt, cs.borderTopColor, x, y + bt / 2, x + w, y + bt / 2)
    if (cs.borderBottomStyle !== 'none') drawSide(bb, cs.borderBottomColor, x, y + h - bb / 2, x + w, y + h - bb / 2)
    if (cs.borderLeftStyle !== 'none') drawSide(bl, cs.borderLeftColor, x + bl / 2, y, x + bl / 2, y + h)
    if (cs.borderRightStyle !== 'none') drawSide(br, cs.borderRightColor, x + w - br / 2, y, x + w - br / 2, y + h)
  }

  const drawElement = (el) => {
    if (el.nodeType !== 1) return
    if (el.dataset && el.dataset.glassIgnore === 'true') return

    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') return
    const opacity = parseFloat(cs.opacity)
    if (opacity <= 0.005) return

    const rect = el.getBoundingClientRect()
    // Keep wide margin for blurred elements
    const margin = 260
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.bottom < -margin ||
      rect.top > height + margin ||
      rect.right < -margin ||
      rect.left > width + margin
    ) {
      return
    }

    const maskImg =
      cs.maskImage && cs.maskImage !== 'none'
        ? cs.maskImage
        : cs.webkitMaskImage && cs.webkitMaskImage !== 'none'
          ? cs.webkitMaskImage
          : ''
    const maskLayers = maskImg ? splitTopLevel(maskImg) : []
    const radialMaskLayer = maskLayers.find((l) => l.startsWith('radial-gradient(')) || null

    let prevCtx = null
    let maskCanvas = null
    if (radialMaskLayer) {
      prevCtx = ctx
      prevCtx.save()
      if (opacity < 1) prevCtx.globalAlpha *= opacity

      maskCanvas = document.createElement('canvas')
      maskCanvas.width = canvas.width
      maskCanvas.height = canvas.height
      const maskCtx = maskCanvas.getContext('2d')
      maskCtx.scale(dpr, dpr)
      ctx = maskCtx
    }

    try {
      ctx.save()
      if (!radialMaskLayer && opacity < 1) ctx.globalAlpha *= opacity

      const hasFilter = cs.filter && cs.filter !== 'none'
      if (hasFilter) ctx.filter = cs.filter

      const radii = [
        parseFloat(cs.borderTopLeftRadius) || 0,
        parseFloat(cs.borderTopRightRadius) || 0,
        parseFloat(cs.borderBottomRightRadius) || 0,
        parseFloat(cs.borderBottomLeftRadius) || 0,
      ]

      if (el.tagName.toLowerCase() === 'svg') {
        const img = svgImageMap.get(el)
        if (img) {
          ctx.drawImage(img, rect.left, rect.top, rect.width, rect.height)
        }
        ctx.restore()
      } else {
        if (el.tagName === 'IMG' && el.complete && el.naturalWidth > 0) {
          ctx.save()
          roundedPath(ctx, rect.left, rect.top, rect.width, rect.height, radii)
          ctx.clip()
          ctx.drawImage(el, rect.left, rect.top, rect.width, rect.height)
          ctx.restore()
        } else if (el.tagName === 'CANVAS') {
          ctx.drawImage(el, rect.left, rect.top, rect.width, rect.height)
        } else {
          drawBackgroundLayers(el, cs, rect.left, rect.top, rect.width, rect.height, radii)
          drawBorders(cs, rect.left, rect.top, rect.width, rect.height, radii)
          if (el.tagName === 'INPUT') {
            const rawVal = el.value || ''
            const displayTxt = rawVal
              ? el.type === 'password'
                ? '•'.repeat(rawVal.length)
                : rawVal
              : el.placeholder || ''
            if (displayTxt) {
              const padL = parseFloat(cs.paddingLeft) || 12
              const padR = parseFloat(cs.paddingRight) || 12
              const fontSize = cs.fontSize || '14px'
              ctx.save()
              roundedPath(ctx, rect.left, rect.top, rect.width, rect.height, radii)
              ctx.clip()
              ctx.font = `${cs.fontStyle || 'normal'} ${cs.fontWeight || '400'} ${fontSize} ${cs.fontFamily || 'sans-serif'}`
              ctx.textAlign = 'left'
              ctx.textBaseline = 'middle'
              if (!rawVal) ctx.globalAlpha *= 0.42
              ctx.fillStyle = cs.color || '#ffffff'
              ctx.fillText(displayTxt, rect.left + padL, rect.top + rect.height / 2, Math.max(10, rect.width - padL - padR))
              ctx.restore()
            }
          }
        }

        // Reset blur filters before drawing children; keep drop-shadow for direct text nodes.
        if (hasFilter && !cs.filter.includes('drop-shadow')) ctx.filter = 'none'

        const clips =
          cs.overflow === 'hidden' || cs.overflow === 'clip' || cs.overflowX === 'hidden' || cs.overflowY === 'hidden'
        if (clips) {
          roundedPath(ctx, rect.left, rect.top, rect.width, rect.height, radii)
          ctx.clip()
        }

        // Order children by CSS stacking order (non-positioned / zIndex ascending)
        const childNodes = Array.from(el.childNodes)
        const elementChildren = []
        const textChildren = []
        childNodes.forEach((n, domIdx) => {
          if (n.nodeType === 3) textChildren.push({ node: n, domIdx })
          else if (n.nodeType === 1) {
            const ccs = getComputedStyle(n)
            const zi = ccs.position !== 'static' && ccs.zIndex !== 'auto' ? parseInt(ccs.zIndex, 10) || 0 : 0
            elementChildren.push({ node: n, domIdx, zi })
          }
        })

        // Draw text nodes belonging directly to this element
        const strokeW = parseFloat(cs.webkitTextStrokeWidth) || 0
        const strokeColor = cs.webkitTextStrokeColor
        const hasStroke =
          strokeW > 0 &&
          strokeColor &&
          strokeColor !== 'rgba(0, 0, 0, 0)' &&
          strokeColor !== 'transparent'

        for (const { node } of textChildren) {
          const lines = extractLinesForTextNode(node)
          if (lines.length === 0) continue

          const fontSize = cs.fontSize || '16px'
          const fontFamily = cs.fontFamily || 'sans-serif'
          const fontWeight = cs.fontWeight || '400'
          const fontStyle = cs.fontStyle || 'normal'
          ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`
          ctx.textAlign = 'left'
          ctx.textBaseline = 'alphabetic'
          if ('letterSpacing' in ctx) {
            ctx.letterSpacing = cs.letterSpacing && cs.letterSpacing !== 'normal' ? cs.letterSpacing : '0px'
          }

          const isBgClipText =
            (cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text') &&
            cs.backgroundImage &&
            cs.backgroundImage !== 'none'

          if (isBgClipText) {
            const layers = splitTopLevel(cs.backgroundImage)
            const g = parseLinearGradient(layers[0], rect.left, rect.top, rect.width, rect.height, ctx)
            ctx.fillStyle = g || cs.color || '#ffffff'
          } else {
            ctx.fillStyle = cs.color || '#ffffff'
          }

          for (const line of lines) {
            const tr = line.rect
            if (tr.bottom < -40 || tr.top > height + 40) continue
            const txt = applyTextTransform(line.text, cs.textTransform)
            const m = ctx.measureText(txt)
            const ascent = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || parseFloat(fontSize) * 0.8
            const descent = m.fontBoundingBoxDescent || m.actualBoundingBoxDescent || parseFloat(fontSize) * 0.2
            const baselineY = tr.top + (tr.height - (ascent + descent)) / 2 + ascent
            ctx.fillText(txt, tr.left, baselineY)
            if (hasStroke) {
              ctx.lineWidth = strokeW
              ctx.strokeStyle = strokeColor
              ctx.lineJoin = 'round'
              ctx.strokeText(txt, tr.left, baselineY)
            }
          }
        }

        if (hasFilter) ctx.filter = 'none'

        elementChildren.sort((a, b) => (a.zi !== b.zi ? a.zi - b.zi : a.domIdx - b.domIdx))
        for (const { node } of elementChildren) {
          drawElement(node)
        }

        ctx.restore()
      }

      if (radialMaskLayer && maskCanvas) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-in'
        const maskGrad = parseRadialGradient(radialMaskLayer, rect.left, rect.top, rect.width, rect.height, ctx)
        if (maskGrad) {
          ctx.fillStyle = maskGrad
          ctx.fillRect(rect.left, rect.top, rect.width, rect.height)
        }
        ctx.restore()
      }
    } finally {
      if (prevCtx) {
        ctx = prevCtx
        if (maskCanvas) {
          ctx.drawImage(maskCanvas, 0, 0, width, height)
        }
        ctx.restore()
      }
    }
  }

  drawElement(rootEl)

  return { canvas, width, height, dpr }
}
