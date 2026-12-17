import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Layers3,
  Monitor,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { GlassLink } from './glassBreak/GlassBreakContext.jsx'
import { useTheme } from '../theme/ThemeContext.jsx'

const EASE = [0.22, 1, 0.36, 1]
const CYCLE_MS = 4800

const TOOLCHAINS = [
  {
    name: 'Python 3.12',
    icon: Terminal,
    desc: 'Isolated virtualenvs, pip, and ML packages ready instantly.',
  },
  {
    name: 'Rust 1.82',
    icon: Cpu,
    desc: 'Cargo, rustc, clippy, and analyzer cached for fast builds.',
  },
  {
    name: 'Node 22',
    icon: Code2,
    desc: 'Current LTS runtime with pnpm, corepack, and build tools.',
  },
  {
    name: 'OpenJDK 21',
    icon: Layers3,
    desc: 'Full JVM toolchain with Maven and Gradle primed in memory.',
  },
  {
    name: 'Android SDK',
    icon: Monitor,
    desc: 'Platform tools, NDK, and build-tools ready for builds.',
  },
  {
    name: 'Blender 4.2',
    icon: Sparkles,
    desc: 'GPU-accelerated 3D engine and headless scripting ready.',
  },
  {
    name: 'Docker',
    icon: Database,
    desc: 'Rootless containers with shared cache across every build.',
  },
  {
    name: 'Terraform',
    icon: Zap,
    desc: 'Declarative infrastructure binaries and cached providers.',
  },
]

function useVisibleSlots() {
  const [slots, setSlots] = useState(() => {
    if (typeof window === 'undefined') return 4
    if (window.innerWidth >= 1024) return 4
    if (window.innerWidth >= 640) return 2
    return 1
  })

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) setSlots(4)
      else if (window.innerWidth >= 640) setSlots(2)
      else setSlots(1)
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return slots
}

export default function ToolchainTrack() {
  const rootRef = useRef(null)
  const isInView = useInView(rootRef, { once: false, amount: 0.25 })
  const visibleSlots = useVisibleSlots()
  const { isLight } = useTheme()

  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0.68)
  const progressRef = useRef(0.68)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const slotWidthPct = 100 / visibleSlots
  const total = TOOLCHAINS.length
  const activeIdx = ((step % total) + total) % total

  useEffect(() => {
    if (prefersReduced || paused || !isInView) return undefined
    let rafId = 0
    let last = performance.now()

    const tick = (now) => {
      const dt = Math.min(now - last, 80)
      last = now
      const next = progressRef.current + dt / CYCLE_MS
      if (next >= 1) {
        progressRef.current = 0
        setProgress(0)
        setStep((s) => s + 1)
      } else {
        progressRef.current = next
        setProgress(next)
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [paused, isInView, prefersReduced])

  const goToStep = (nextStep) => {
    progressRef.current = 0
    setProgress(0)
    setStep(nextStep)
  }

  // Render an oversized sliding window around `step` so forward, backward,
  // and wrap-around transitions keep every incoming and outgoing card mounted.
  const virtualIndices = []
  for (let v = step - 2; v <= step + visibleSlots + 1; v++) {
    virtualIndices.push(v)
  }

  const clampedBeamPct = Math.max(8, Math.min(100, progress * 100))
  const pinPct = Math.max(6, Math.min(92, clampedBeamPct))
  const colPad = visibleSlots > 1 ? 'pr-6 lg:pr-8' : ''

  return (
    <motion.div
      ref={rootRef}
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, ease: EASE }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-14 select-none"
    >
      {/* Borderless horizontal carousel track */}
      <div className="relative overflow-hidden">
        <motion.div
          animate={{ x: `${-step * slotWidthPct}%` }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.56, ease: EASE }}
          className="relative h-[136px] sm:h-[140px]"
        >
          {virtualIndices.map((v) => {
            const idx = ((v % total) + total) % total
            const item = TOOLCHAINS[idx]
            const Icon = item.icon
            const isActive = v === step
            const isVisible = v >= step && v < step + visibleSlots

            return (
              <div
                key={v}
                aria-hidden={!isVisible}
                style={{ left: `${v * slotWidthPct}%`, width: `${slotWidthPct}%` }}
                onClick={!isActive && isVisible ? () => goToStep(v) : undefined}
                className={`group absolute top-0 flex h-full flex-col justify-between ${colPad} ${
                  !isActive && isVisible ? 'cursor-pointer' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        size={16}
                        className={`shrink-0 transition-all duration-300 ${
                          isActive
                            ? isLight
                              ? 'text-[#0876e8] drop-shadow-[0_0_8px_rgba(19,140,255,0.28)]'
                              : 'text-[#3aa5ff] drop-shadow-[0_0_8px_rgba(58,165,255,0.65)]'
                            : isLight
                              ? 'text-[#0b1220]/30 group-hover:text-[#0b1220]/60'
                              : 'text-white/35 group-hover:text-white/65'
                        }`}
                      />
                      <h3
                        className={`font-mono text-[15px] font-medium tracking-[-0.02em] transition-colors duration-300 ${
                          isActive
                            ? isLight
                              ? 'text-[#0b1220]'
                              : 'text-white'
                            : isLight
                              ? 'text-[#0b1220]/45 group-hover:text-[#0b1220]/75'
                              : 'text-white/50 group-hover:text-white/75'
                        }`}
                      >
                        {item.name}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[10px] transition-opacity duration-300 ${
                        isActive
                          ? isLight
                            ? 'text-[#0876e8] opacity-100'
                            : 'text-[#62c7ff]/90 opacity-100'
                          : isLight
                            ? 'text-[#0b1220]/30 opacity-75'
                            : 'text-white/25 opacity-75'
                      }`}
                    >
                      <span>0{idx + 1}</span>
                      <Check
                        size={11}
                        className={`${isLight ? 'text-[#059669]' : 'text-[#43dc9b]'} transition-opacity duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                    </span>
                  </div>

                  <p
                    className={`mt-2.5 text-[13px] leading-[1.55] transition-colors duration-300 ${
                      isActive
                        ? isLight
                          ? 'text-[#0b1220]/75'
                          : 'text-white/75'
                        : isLight
                          ? 'text-[#0b1220]/35 group-hover:text-[#0b1220]/55'
                          : 'text-white/35 group-hover:text-white/55'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>

                <div
                  className={`pt-3 transition-all duration-300 ${
                    isActive
                      ? 'translate-y-0 opacity-100'
                      : 'pointer-events-none translate-y-1 opacity-0'
                  }`}
                >
                  <GlassLink
                    to="/signup"
                    tabIndex={isActive ? 0 : -1}
                    className={`group/cta inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[.2em] transition-colors ${
                      isLight
                        ? 'text-[#0b1220]/80 hover:text-[#0876e8]'
                        : 'text-white/80 hover:text-[#62c7ff]'
                    }`}
                  >
                    <span>Launch runtime</span>
                    <ArrowRight
                      size={12}
                      className={`${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'} transition-transform duration-200 group-hover/cta:translate-x-0.5`}
                    />
                  </GlassLink>
                </div>
              </div>
            )
          })}
        </motion.div>
      </div>

      {/* Active progress underline + vertical glowing stem + full-width dashed rail */}
      <div className="relative mt-5 pb-1">
        <div
          style={{ width: `${slotWidthPct}%` }}
          className={`relative ${colPad}`}
        >
          {/* Base dim track for active column */}
          <div className={`relative h-[2px] w-full ${isLight ? 'bg-black/10' : 'bg-white/[0.08]'}`}>
            {/* Filling electric-blue gradient bar */}
            <div
              style={{ width: `${clampedBeamPct}%` }}
              className="h-full bg-gradient-to-r from-[#0876e8] via-[#1594ff] to-[#62c7ff] shadow-[0_0_14px_rgba(58,165,255,0.65)]"
            />
            {/* Vertical glowing stem dropping to the dashed rail + glowing dot node */}
            <div
              style={{ left: `${pinPct}%` }}
              className="pointer-events-none absolute top-[2px] -translate-x-1/2"
            >
              <div className="mx-auto h-4 w-px bg-gradient-to-b from-[#62c7ff] to-[#1594ff]/70" />
              <div
                className={`-mt-[3px] h-[7px] w-[7px] rounded-full ${
                  isLight
                    ? 'bg-[#0876e8] shadow-[0_0_10px_#1594ff,0_0_18px_rgba(21,148,255,0.65)]'
                    : 'bg-[#62c7ff] shadow-[0_0_10px_#62c7ff,0_0_22px_rgba(21,148,255,0.95)]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Full-width horizontal dashed track */}
        <div
          aria-hidden="true"
          className="mt-4 h-px w-full"
          style={{
            backgroundImage: isLight
              ? 'repeating-linear-gradient(to right, rgba(11,18,32,0.2) 0 4px, transparent 4px 10px)'
              : 'repeating-linear-gradient(to right, rgba(255,255,255,0.22) 0 4px, transparent 4px 10px)',
          }}
        />
      </div>

      {/* Bottom navigation arrows + discrete runtime index dots */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            aria-label="Previous toolchain"
            className={`flex h-9 w-9 items-center justify-center rounded-md border transition active:scale-95 ${
              isLight
                ? 'border-black/15 bg-white/80 text-[#0b1220]/70 hover:border-[#0876e8]/60 hover:bg-[#138cff]/10 hover:text-[#0b1220]'
                : 'border-white/15 bg-white/[0.03] text-white/65 hover:border-[#3aa5ff]/60 hover:bg-[#138cff]/15 hover:text-white'
            }`}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => goToStep(step + 1)}
            aria-label="Next toolchain"
            className={`flex h-9 w-9 items-center justify-center rounded-md border transition active:scale-95 ${
              isLight
                ? 'border-black/15 bg-white/80 text-[#0b1220]/70 hover:border-[#0876e8]/60 hover:bg-[#138cff]/10 hover:text-[#0b1220]'
                : 'border-white/15 bg-white/[0.03] text-white/65 hover:border-[#3aa5ff]/60 hover:bg-[#138cff]/15 hover:text-white'
            }`}
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 sm:flex" role="tablist" aria-label="Toolchains">
            {TOOLCHAINS.map((tool, i) => {
              const selected = i === activeIdx
              const diff = i - activeIdx
              return (
                <button
                  key={tool.name}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Select ${tool.name}`}
                  onClick={() => {
                    if (i === activeIdx) return
                    const shortest =
                      Math.abs(diff) <= total / 2
                        ? diff
                        : diff > 0
                          ? diff - total
                          : diff + total
                    goToStep(step + shortest)
                  }}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    selected
                      ? 'w-5 bg-[#1594ff] shadow-[0_0_8px_rgba(58,165,255,0.7)]'
                      : isLight
                        ? 'w-1.5 bg-black/15 hover:bg-black/35'
                        : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                />
              )
            })}
          </div>
          <span className={`font-mono text-[10px] tracking-[.2em] ${isLight ? 'text-[#0b1220]/45' : 'text-white/35'}`}>
            0{activeIdx + 1} / 0{total}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
