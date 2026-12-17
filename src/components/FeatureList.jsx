import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../theme/ThemeContext.jsx'

const STEP_DURATION = 3800

export default function FeatureList({ items }) {
  const { isLight } = useTheme()
  const [activeIdx, setActiveIdx] = useState(0)
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const listRef = useRef(null)
  const itemRefs = useRef([])
  const barRef = useRef(null)
  const tipRef = useRef(null)
  const elapsedRef = useRef(0)
  const hoveredRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    setReducedMotion(Boolean(mq?.matches))
    const onChange = (e) => setReducedMotion(e.matches)
    mq?.addEventListener?.('change', onChange)
    return () => mq?.removeEventListener?.('change', onChange)
  }, [])

  useEffect(() => {
    const el = listRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true)
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const bar = barRef.current
    const tip = tipRef.current
    const item = itemRefs.current[activeIdx]
    const list = listRef.current
    if (!bar || !item || !list) return

    const totalH = list.scrollHeight || 1
    const rowTop = item.offsetTop
    const rowH = item.offsetHeight

    const applyHeight = (h) => {
      const clamped = Math.max(4, Math.min(totalH, h))
      bar.style.height = `${clamped.toFixed(1)}px`
      if (tip) tip.style.top = `${Math.max(0, clamped - 3).toFixed(1)}px`
    }

    if (reducedMotion) {
      applyHeight(rowTop + rowH)
      return
    }

    elapsedRef.current = 0
    applyHeight(rowTop + 4)

    if (!inView) return

    let last = performance.now()
    let rafId = 0

    const tick = (now) => {
      const dt = Math.min(64, now - last)
      last = now

      if (hoveredRef.current === null) {
        elapsedRef.current += dt
      } else {
        // Finish sweeping the hovered item smoothly and hold while cursor remains on it
        elapsedRef.current = Math.min(STEP_DURATION, elapsedRef.current + dt * 1.8)
      }

      const progress = Math.min(1, elapsedRef.current / STEP_DURATION)
      applyHeight(rowTop + rowH * progress)

      if (progress >= 1 && hoveredRef.current === null) {
        setActiveIdx((prev) => (prev + 1) % items.length)
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeIdx, inView, reducedMotion, items.length])

  const handleEnter = (idx) => {
    hoveredRef.current = idx
    if (idx !== activeIdx) {
      setActiveIdx(idx)
    }
  }

  return (
    <div
      ref={listRef}
      onMouseLeave={() => {
        hoveredRef.current = null
      }}
      className="relative pl-7 sm:pl-10"
    >
      {/* Continuous muted vertical track */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 top-0 w-[2px] ${
          isLight ? 'bg-black/10' : 'bg-white/10'
        }`}
      />

      {/* Animated vertical gradient progress bar (violet -> electric blue -> cyan) */}
      <div
        ref={barRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 w-[2px] rounded-full transition-opacity duration-300"
        style={{
          height: '0px',
          background:
            'linear-gradient(180deg, #7c4dff 0%, #3b6cff 48%, #1594ff 82%, #67dbff 100%)',
          boxShadow: '0 0 14px rgba(58, 165, 255, 0.5)',
        }}
      />

      {/* Luminous leading edge tip */}
      <span
        ref={tipRef}
        aria-hidden="true"
        className={`pointer-events-none absolute left-[-2px] top-0 h-1.5 w-1.5 rounded-full ${
          isLight
            ? 'bg-[#0876e8] shadow-[0_0_10px_#1594ff]'
            : 'bg-[#8be4ff] shadow-[0_0_12px_#67dbff]'
        }`}
      />

      <div className={isLight ? 'divide-y divide-black/10' : 'divide-y divide-white/[0.08]'}>
        {items.map((f, idx) => {
          const isActive = idx === activeIdx
          const Icon = f.icon
          return (
            <button
              key={f.n}
              type="button"
              data-cursor-label={`module ${f.n}`}
              ref={(el) => {
                itemRefs.current[idx] = el
              }}
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => handleEnter(idx)}
              onFocus={() => setActiveIdx(idx)}
              aria-current={isActive ? 'step' : undefined}
              className="group relative block w-full py-8 text-left outline-none transition-all duration-500 ease-out first:pt-2 last:pb-2"
            >
              {/* Subtle top highlight rule when active */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 top-0 h-px transition-all duration-500 ${
                  isActive
                    ? 'w-full bg-gradient-to-r from-[#3aa5ff]/70 via-[#1594ff]/25 to-transparent opacity-100'
                    : 'w-0 opacity-0'
                }`}
              />

              <div className="flex gap-5 sm:gap-8">
                <span
                  className={`font-mono text-xs transition-colors duration-500 ${
                    isActive
                      ? isLight
                        ? 'text-[#0876e8]'
                        : 'text-[#62c7ff]'
                      : isLight
                        ? 'text-[#0b1220]/25 group-hover:text-[#0b1220]/50'
                        : 'text-white/15 group-hover:text-white/40'
                  }`}
                >
                  {f.n}
                </span>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p
                        className={`font-mono text-[9px] tracking-[.23em] transition-colors duration-500 ${
                          isActive
                            ? isLight
                              ? 'text-[#0876e8]'
                              : 'text-[#3aa5ff]'
                            : isLight
                              ? 'text-[#0b1220]/25 group-hover:text-[#0b1220]/50'
                              : 'text-white/15 group-hover:text-white/35'
                        }`}
                      >
                        {f.eyebrow}
                      </p>
                      <h3
                        className={`mt-3 font-mono text-2xl font-light tracking-tight transition-all duration-500 sm:text-3xl ${
                          isActive
                            ? isLight
                              ? 'translate-x-0 text-[#0b1220]'
                              : 'translate-x-0 text-white'
                            : isLight
                              ? 'text-[#0b1220]/30 group-hover:text-[#0b1220]/65'
                              : 'text-white/20 group-hover:text-white/50'
                        }`}
                      >
                        {f.title}
                      </h3>
                    </div>

                    <Icon
                      size={20}
                      className={`shrink-0 transition-all duration-500 ${
                        isActive
                          ? isLight
                            ? 'scale-110 text-[#0876e8] drop-shadow-[0_0_8px_rgba(19,140,255,0.28)]'
                            : 'scale-110 text-[#3aa5ff] drop-shadow-[0_0_10px_rgba(58,165,255,0.45)]'
                          : isLight
                            ? 'text-[#0b1220]/25 group-hover:text-[#0b1220]/55'
                            : 'text-white/15 group-hover:text-white/40'
                      }`}
                    />
                  </div>

                  <p
                    className={`mt-3 max-w-md text-sm leading-relaxed transition-colors duration-500 ${
                      isActive
                        ? isLight
                          ? 'text-[#0b1220]/75'
                          : 'text-white/75'
                        : isLight
                          ? 'text-[#0b1220]/25 group-hover:text-[#0b1220]/55'
                          : 'text-white/15 group-hover:text-white/40'
                    }`}
                  >
                    {f.body}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
