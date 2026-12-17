import { useEffect, useMemo, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

/**
 * Generates an SVG path that enters horizontally at y0, smoothly bends
 * through a rounded 45-degree S-curve between x1 and x2 to y1, and exits horizontally.
 */
function buildTracePath(y0, x1, x2, y1, radius = 26) {
  if (Math.abs(y1 - y0) < 0.5) {
    return `M -20 ${y0} L 1460 ${y1}`
  }
  const dir = y1 > y0 ? 1 : -1
  const dx = Math.abs(y1 - y0)
  const midX1 = x1
  const midX2 = x1 + dx
  const r = Math.min(radius, dx * 0.45)
  const diagProj = r * 0.707

  if (x2 > midX2 + 40) {
    const stepY = y0 + dir * dx * 0.48
    const sDx = Math.abs(stepY - y0)
    const sEnd = x1 + sDx
    const r1 = Math.min(radius, sDx * 0.45)
    const d1 = r1 * 0.707
    const r2 = Math.min(radius, Math.abs(y1 - stepY) * 0.45)
    const d2 = r2 * 0.707
    const fEnd = x2 + Math.abs(y1 - stepY)
    return [
      `M -20 ${y0}`,
      `L ${x1 - r1} ${y0}`,
      `Q ${x1} ${y0} ${x1 + d1} ${y0 + dir * d1}`,
      `L ${sEnd - d1} ${stepY - dir * d1}`,
      `Q ${sEnd} ${stepY} ${sEnd + r1} ${stepY}`,
      `L ${x2 - r2} ${stepY}`,
      `Q ${x2} ${stepY} ${x2 + d2} ${stepY + dir * d2}`,
      `L ${fEnd - d2} ${y1 - dir * d2}`,
      `Q ${fEnd} ${y1} ${fEnd + r2} ${y1}`,
      `L 1460 ${y1}`,
    ].join(' ')
  }

  return [
    `M -20 ${y0}`,
    `L ${midX1 - r} ${y0}`,
    `Q ${midX1} ${y0} ${midX1 + diagProj} ${y0 + dir * diagProj}`,
    `L ${midX2 - diagProj} ${y1 - dir * diagProj}`,
    `Q ${midX2} ${y1} ${midX2 + r} ${y1}`,
    `L 1460 ${y1}`,
  ].join(' ')
}

const TRACE_SPECS = [
  // Upper bundle: bends upward cleanly
  {
    id: 't1',
    d: buildTracePath(88, 665, 665, 24, 22),
    base: 'rgba(124, 77, 255, 0.24)',
    glow: '#9d5cff',
    core: '#c084fc',
    head: '#f5e8ff',
  },
  {
    id: 't2',
    d: buildTracePath(101, 648, 648, 40, 22),
    base: 'rgba(56, 178, 255, 0.22)',
    glow: '#7c4dff',
    core: '#a855f7',
    head: '#f3e8ff',
  },
  // Center carrier: subtle stepped jog across middle
  {
    id: 't3',
    d: 'M -20 114 L 465 114 Q 480 114 489 122 L 498 130 Q 507 138 522 138 L 580 138 Q 595 138 604 130 L 613 122 Q 622 114 637 114 L 1460 114',
    base: 'rgba(21, 148, 255, 0.25)',
    glow: '#1594ff',
    core: '#38bdf8',
    head: '#e6f8ff',
  },
  // Lower bundle: nested double-jog S-curves routing downward
  {
    id: 't4',
    d: buildTracePath(127, 610, 745, 166, 20),
    base: 'rgba(21, 148, 255, 0.25)',
    glow: '#1594ff',
    core: '#38bdf8',
    head: '#ffffff',
  },
  {
    id: 't5',
    d: buildTracePath(140, 591, 726, 181, 20),
    base: 'rgba(108, 74, 255, 0.23)',
    glow: '#7c4dff',
    core: '#a855f7',
    head: '#f5e8ff',
  },
  {
    id: 't6',
    d: buildTracePath(153, 572, 707, 196, 20),
    base: 'rgba(56, 178, 255, 0.19)',
    glow: '#1594ff',
    core: '#54d2ff',
    head: '#e6f8ff',
  },
]

const PULSE_SEQUENCE = [3, 1, 2, 4, 0, 5]
const PULSE_DURATION = 2600

export default function SignalTracesDivider() {
  const { isLight } = useTheme()
  const glowRefs = useRef([])
  const coreRefs = useRef([])
  const headRefs = useRef([])
  const baseGlowRefs = useRef([])
  const lengthsRef = useRef([])

  const specs = useMemo(() => TRACE_SPECS, [])

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    lengthsRef.current = specs.map((_, i) => glowRefs.current[i]?.getTotalLength?.() || 1600)

    const hideAll = () => {
      specs.forEach((_, i) => {
        if (glowRefs.current[i]) glowRefs.current[i].style.opacity = '0'
        if (coreRefs.current[i]) coreRefs.current[i].style.opacity = '0'
        if (headRefs.current[i]) headRefs.current[i].style.opacity = '0'
        if (baseGlowRefs.current[i]) baseGlowRefs.current[i].style.opacity = '0'
      })
    }

    if (reduced) {
      hideAll()
      if (baseGlowRefs.current[3]) baseGlowRefs.current[3].style.opacity = '0.55'
      return
    }

    let rafId = 0
    const start = performance.now()

    const render = (now) => {
      const elapsed = now - start
      const seqIdx = Math.floor(elapsed / PULSE_DURATION) % PULSE_SEQUENCE.length
      const activeTrack = PULSE_SEQUENCE[seqIdx]
      const rawP = (elapsed % PULSE_DURATION) / PULSE_DURATION
      const laneFade =
        rawP < 0.12 ? rawP / 0.12 : rawP > 0.85 ? (1 - rawP) / 0.15 : 1

      specs.forEach((_, i) => {
        const len = lengthsRef.current[i] || 1600
        const glowEl = glowRefs.current[i]
        const coreEl = coreRefs.current[i]
        const headEl = headRefs.current[i]
        const baseGlowEl = baseGlowRefs.current[i]

        if (i !== activeTrack) {
          if (glowEl) glowEl.style.opacity = '0'
          if (coreEl) coreEl.style.opacity = '0'
          if (headEl) headEl.style.opacity = '0'
          if (baseGlowEl) baseGlowEl.style.opacity = '0'
          return
        }

        const glowLen = 460
        const coreLen = 340
        const headLen = 92
        const travel = -glowLen + (len + glowLen + 140) * rawP

        if (baseGlowEl) {
          baseGlowEl.style.opacity = String((0.42 * laneFade).toFixed(3))
        }

        if (glowEl) {
          glowEl.style.opacity = String((0.62 * laneFade).toFixed(3))
          glowEl.style.strokeDasharray = `${glowLen} ${len * 2}`
          glowEl.style.strokeDashoffset = `${(-travel).toFixed(1)}`
        }

        if (coreEl) {
          coreEl.style.opacity = String((0.95 * laneFade).toFixed(3))
          coreEl.style.strokeDasharray = `${coreLen} ${len * 2}`
          coreEl.style.strokeDashoffset = `${(-(travel + (glowLen - coreLen))).toFixed(1)}`
        }

        if (headEl) {
          headEl.style.opacity = String((0.98 * laneFade).toFixed(3))
          headEl.style.strokeDasharray = `${headLen} ${len * 2}`
          headEl.style.strokeDashoffset = `${(-(travel + (glowLen - headLen))).toFixed(1)}`
        }
      })

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [specs])

  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full overflow-hidden py-1 sm:py-2"
    >
      <div
        className="relative mx-auto w-full max-w-[1600px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.92) 9%, black 22%, black 78%, rgba(0,0,0,0.92) 91%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.92) 9%, black 22%, black 78%, rgba(0,0,0,0.92) 91%, transparent 100%)',
        }}
      >
        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="h-[140px] w-full sm:h-[200px]"
        >
          <defs>
            <filter id="traceSoftBlur" x="-10%" y="-40%" width="120%" height="180%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          {/* Subtle ambient base circuit tracks */}
          {specs.map((t) => (
            <path
              key={`${t.id}-base`}
              d={t.d}
              stroke={isLight ? 'rgba(15, 82, 195, 0.16)' : t.base}
              strokeWidth="1.35"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* Full-lane soft pre-glow for currently active signal track */}
          {specs.map((t, i) => (
            <path
              key={`${t.id}-lane`}
              ref={(el) => {
                baseGlowRefs.current[i] = el
              }}
              d={t.d}
              stroke={t.glow}
              strokeWidth="2.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0, transition: 'opacity 180ms ease' }}
              filter="url(#traceSoftBlur)"
            />
          ))}

          {/* Animated blurred trailing bloom */}
          {specs.map((t, i) => (
            <path
              key={`${t.id}-glow`}
              ref={(el) => {
                glowRefs.current[i] = el
              }}
              d={t.d}
              stroke={t.glow}
              strokeWidth="6.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0 }}
              filter="url(#traceSoftBlur)"
            />
          ))}

          {/* Animated crisp colored signal streak */}
          {specs.map((t, i) => (
            <path
              key={`${t.id}-core`}
              ref={(el) => {
                coreRefs.current[i] = el
              }}
              d={t.d}
              stroke={t.core}
              strokeWidth="2.3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0 }}
            />
          ))}

          {/* Hot white leading energy packet */}
          {specs.map((t, i) => (
            <path
              key={`${t.id}-head`}
              ref={(el) => {
                headRefs.current[i] = el
              }}
              d={t.d}
              stroke={t.head}
              strokeWidth="2.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0 }}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
