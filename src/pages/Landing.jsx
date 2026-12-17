import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Check, Circle, Database, Menu, Monitor, MousePointer2, Play, ShieldCheck, Terminal, X, Zap } from 'lucide-react'
import { GlassLink } from '../components/glassBreak/GlassBreakContext.jsx'
import HeroTorchStage from '../components/HeroTorchStage.jsx'
import HeroDotWave from '../components/HeroDotWave.jsx'
import SignalMarquee from '../components/SignalMarquee.jsx'
import FeatureList from '../components/FeatureList.jsx'
import OrianCoreSculpture from '../components/OrianCoreSculpture.jsx'
import ScanlineWaveBg from '../components/ScanlineWaveBg.jsx'
import SignalTracesDivider from '../components/SignalTracesDivider.jsx'
import ArcOSMarquee from '../components/ArcOSMarquee.jsx'
import ToolchainTrack from '../components/ToolchainTrack.jsx'
import FooterPrismCanvas from '../components/FooterPrismCanvas.jsx'
import OrianFooter from '../components/OrianFooter.jsx'
import Reveal from '../components/Reveal.jsx'
import { useTheme } from '../theme/ThemeContext.jsx'

const EASE = [0.22, 1, 0.36, 1]

const features = [
  { n: '01', eyebrow: 'SHELL ACCESS', title: 'A real Linux shell.', body: 'No simulated terminal. No restricted sandbox. Open a proper shell with the tools you already know.', icon: Terminal },
  { n: '02', eyebrow: 'VISUAL APPS', title: 'Your desktop, streamed.', body: 'Launch editors, Android Studio, Blender, and graphical workflows from any browser.', icon: Monitor },
  { n: '03', eyebrow: 'PERSISTENT STATE', title: 'Your work stays put.', body: 'Files, packages, and configuration survive the session. Close the tab. Come back ready.', icon: Database },
]

function Cursor() {
  const { isLight } = useTheme()
  const [pos, setPos] = useState({ x: -50, y: -50 })
  const [label, setLabel] = useState('')
  useEffect(() => {
    const move = (e) => {
      setPos({ x: e.clientX, y: e.clientY })
      const target = e.target.closest?.('a,button')
      setLabel(target ? (target.dataset.cursorLabel || target.textContent?.trim().replace(/\s+/g, ' ').slice(0, 22) || 'open') : '')
    }
    const clearLabel = () => setLabel('')
    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', clearLabel, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', clearLabel)
    }
  }, [])
  return (
    <div
      aria-hidden
      data-glass-ignore="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
    >
      <div
        className={`flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-transform duration-200 ${
          isLight
            ? 'border-[#0b1220]/50 bg-[#0b1220]/[0.04]'
            : 'border-white/70 bg-white/5 mix-blend-difference'
        }`}
      >
        <span className={`h-1 w-1 rounded-full ${isLight ? 'bg-[#0b1220]' : 'bg-white'}`} />
      </div>
      {label && (
        <span
          className={`cursor-pop absolute left-4 top-3 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[.16em] ${
            isLight
              ? 'border-[#0876e8]/30 bg-white/95 text-[#0876e8] shadow-[0_8px_20px_rgba(12,35,75,0.14)]'
              : 'border-[#3aa5ff]/40 bg-[#07111f]/90 text-[#8bd7ff] shadow-[0_0_20px_rgba(21,148,255,.25)]'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  )
}

function Nav() {
  const { isLight } = useTheme()
  const [open, setOpen] = useState(false)
  const links = [['Platform', '#features'], ['ArcOS', '#arcos'], ['Toolchains', '#toolchains'], ['Why Orian', '#why']]
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="absolute inset-x-0 top-0 z-40 px-5 pt-5 sm:px-8 sm:pt-7"
    >
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between">
        <Link to="/" className={`flex items-center gap-2.5 ${isLight ? 'text-[#0b1220]' : 'text-white'}`}>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border ${
              isLight ? 'border-black/25 bg-white/75' : 'border-white/40'
            }`}
          >
            <span className="h-2.5 w-2.5 rotate-45 bg-[#198fff] shadow-[0_0_16px_#198fff]" />
          </span>
          <span className="font-display text-sm font-semibold tracking-[.22em]">
            ORIAN <span className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'}>/ STUDIO</span>
          </span>
        </Link>
        <div
          className={`hidden items-center gap-1 rounded-full border p-1 backdrop-blur-xl md:flex ${
            isLight
              ? 'border-black/10 bg-white/75 shadow-sm'
              : 'border-white/10 bg-white/[.06]'
          }`}
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className={`rounded-full px-4 py-2 text-[11px] transition ${
                isLight
                  ? 'text-[#0b1220]/65 hover:bg-black/[0.06] hover:text-[#0b1220]'
                  : 'text-white/55 hover:bg-white/10 hover:text-white'
              }`}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <GlassLink
            to="/login"
            className={`px-3 text-[11px] transition ${
              isLight ? 'text-[#0b1220]/65 hover:text-[#0b1220]' : 'text-white/50 hover:text-white'
            }`}
          >
            Log in
          </GlassLink>
          <GlassLink
            to="/signup"
            className="flex items-center gap-2 rounded-full bg-[#138cff] px-4 py-2.5 text-[11px] font-semibold text-white shadow-[0_0_25px_rgba(19,140,255,.3)] transition hover:bg-[#45a5ff]"
          >
            Launch workspace <ArrowUpRight size={13} />
          </GlassLink>
        </div>
        <button
          onClick={() => setOpen(true)}
          className={`rounded-full border p-2 md:hidden ${
            isLight ? 'border-black/15 bg-white/80 text-[#0b1220]' : 'border-white/15 text-white'
          }`}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
      </nav>
      {open && (
        <div className={`fixed inset-0 p-6 md:hidden ${isLight ? 'bg-[#f4f7fc]' : 'bg-black'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-display text-sm font-semibold tracking-[.22em] ${isLight ? 'text-[#0b1220]' : 'text-white'}`}>
              ORIAN <span className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'}>/ STUDIO</span>
            </span>
            <button
              onClick={() => setOpen(false)}
              className={`rounded-full border p-2 ${
                isLight ? 'border-black/15 text-[#0b1220]' : 'border-white/15 text-white'
              }`}
            >
              <X size={18} />
            </button>
          </div>
          <div className="mt-14 space-y-1">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between border-b py-5 font-display text-2xl ${
                  isLight ? 'border-black/10 text-[#0b1220]' : 'border-white/10 text-white'
                }`}
              >
                {label}
                <ArrowUpRight size={18} className={isLight ? 'text-[#0b1220]/40' : 'text-white/40'} />
              </a>
            ))}
            <GlassLink
              to="/signup"
              onClick={() => setOpen(false)}
              className="mt-8 block rounded-xl bg-[#138cff] py-3 text-center text-sm font-semibold text-white"
            >
              Launch workspace
            </GlassLink>
          </div>
        </div>
      )}
    </motion.header>
  )
}

function Starfield({ isLight = false }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: (i * 47) % 100,
        top: (i * 71) % 100,
        size: i % 9 === 0 ? 2 : 1,
        delay: (i % 12) * 0.18,
      })),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className={`animate-pulse absolute rounded-full ${isLight ? 'bg-[#0c56b8]/45' : 'bg-white/60'}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            opacity: i % 5 === 0 ? 0.7 : 0.25,
          }}
        />
      ))}
    </div>
  )
}

function Hero() {
  const { isLight } = useTheme()
  const heroRef = useRef(null)
  const stageRef = useRef(null)
  const torchState = useRef({
    active: false,
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
    targetR: 300,
    curR: 300,
    initialized: false,
  })

  useEffect(() => {
    const hero = heroRef.current
    const stage = stageRef.current
    if (!hero || !stage) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const syncCenter = () => {
      const hr = hero.getBoundingClientRect()
      const sr = stage.getBoundingClientRect()
      const cx = sr.left - hr.left + sr.width / 2
      const cy = sr.top - hr.top + sr.height / 2
      const restR = Math.min(310, Math.max(155, sr.width * 0.34))
      torchState.current.active = false
      torchState.current.curX = cx
      torchState.current.curY = cy
      torchState.current.targetX = cx
      torchState.current.targetY = cy
      torchState.current.curR = restR
      torchState.current.targetR = restR
      torchState.current.initialized = true

      if (reduced) {
        hero.style.setProperty('--hero-tx', `${cx}px`)
        hero.style.setProperty('--hero-ty', `${cy}px`)
        hero.style.setProperty('--hero-r', `${restR * 1.15}px`)
        stage.style.setProperty('--tx', `${sr.width / 2}px`)
        stage.style.setProperty('--ty', `${sr.height / 2}px`)
        stage.style.setProperty('--torch-r', `${restR}px`)
      }
    }

    syncCenter()
    window.addEventListener('resize', syncCenter)

    let rafId = 0
    const tick = () => {
      const st = torchState.current
      const ease = st.active ? 0.36 : 0.09
      st.curX += (st.targetX - st.curX) * ease
      st.curY += (st.targetY - st.curY) * ease
      st.curR += (st.targetR - st.curR) * 0.16

      const hr = hero.getBoundingClientRect()
      const sr = stage.getBoundingClientRect()
      const stageX = st.curX - (sr.left - hr.left)
      const stageY = st.curY - (sr.top - hr.top)

      hero.style.setProperty('--hero-tx', `${st.curX.toFixed(1)}px`)
      hero.style.setProperty('--hero-ty', `${st.curY.toFixed(1)}px`)
      hero.style.setProperty('--hero-r', `${(st.curR * 1.15).toFixed(1)}px`)
      stage.style.setProperty('--tx', `${stageX.toFixed(1)}px`)
      stage.style.setProperty('--ty', `${stageY.toFixed(1)}px`)
      stage.style.setProperty('--torch-r', `${st.curR.toFixed(1)}px`)

      rafId = requestAnimationFrame(tick)
    }

    if (!reduced) {
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      window.removeEventListener('resize', syncCenter)
      cancelAnimationFrame(rafId)
    }
  }, [])

  const updatePointer = (e) => {
    const hero = heroRef.current
    const stage = stageRef.current
    if (!hero) return
    const hr = hero.getBoundingClientRect()
    const sr = stage?.getBoundingClientRect()
    torchState.current.active = true
    torchState.current.targetX = e.clientX - hr.left
    torchState.current.targetY = e.clientY - hr.top
    torchState.current.targetR = sr ? Math.min(360, Math.max(165, sr.width * 0.32)) : 340
  }

  const resetPointer = () => {
    const hero = heroRef.current
    const stage = stageRef.current
    if (!hero || !stage) return
    const hr = hero.getBoundingClientRect()
    const sr = stage.getBoundingClientRect()
    torchState.current.active = false
    torchState.current.targetX = sr.left - hr.left + sr.width / 2
    torchState.current.targetY = sr.top - hr.top + sr.height / 2
    torchState.current.targetR = Math.min(310, Math.max(155, sr.width * 0.34))
  }

  const heroMask =
    'radial-gradient(circle var(--hero-r, 360px) at var(--hero-tx, 50%) var(--hero-ty, 44%), rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, transparent 82%)'

  return (
    <section
      ref={heroRef}
      data-nav={isLight ? 'light' : 'dark'}
      onPointerMove={updatePointer}
      onPointerDown={updatePointer}
      onPointerLeave={resetPointer}
      className={`relative flex min-h-[780px] flex-col overflow-hidden bg-transparent sm:min-h-screen ${
        isLight ? 'text-[#0b1220]' : 'text-white'
      }`}
    >
      {/* Dim ambient starfield */}
      <div className={isLight ? 'opacity-25' : 'opacity-30'}>
        <Starfield isLight={isLight} />
      </div>

      {/* Torch-revealed brighter starfield */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          WebkitMaskImage: heroMask,
          maskImage: heroMask,
        }}
      >
        <Starfield isLight={isLight} />
      </div>

      {/* Flowing 3D dot-ribbon wave behind ORIAN */}
      <HeroDotWave pointerRef={torchState} />

      <div
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? 'bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(220,231,247,0.45)_92%)]'
            : 'bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,.55)_88%)]'
        }`}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-6 pb-6 pt-24 sm:px-8 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05, ease: EASE }}
          className="relative flex items-center justify-center"
        >
          <div
            className={`text-center font-mono text-[10px] uppercase tracking-[.5em] ${
              isLight ? 'text-[#0b1220]/40' : 'text-white/25'
            }`}
          >
            ORIAN <span className={isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}>/</span> STUDIO{' '}
            <span className={`ml-3 ${isLight ? 'text-[#0b1220]/30' : 'text-white/15'}`}>SYSTEM 01</span>
          </div>
          <div
            className={`absolute right-0 top-1/2 hidden -translate-y-1/2 items-center gap-3 text-[10px] sm:flex ${
              isLight ? 'text-[#0b1220]/55' : 'text-white/45'
            }`}
          >
            <div className={`h-9 w-9 rounded border p-1 ${isLight ? 'border-black/15' : 'border-white/20'}`}>
              <div className="grid h-full grid-cols-3 gap-0.5 opacity-60">
                {Array.from({ length: 9 }, (_, i) => (
                  <span
                    key={i}
                    className={
                      i % 2
                        ? isLight
                          ? 'bg-[#0b1220]'
                          : 'bg-white'
                        : isLight
                          ? 'bg-[#0b1220]/20'
                          : 'bg-white/20'
                    }
                  />
                ))}
              </div>
            </div>
            <span>easy to start<br />in one click</span>
          </div>
        </motion.div>

        {/* Centered & horizontally elaborated ORIAN torch showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.965, filter: 'blur(8px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
          className="flex w-full flex-1"
        >
          <HeroTorchStage stageRef={stageRef} />
        </motion.div>

        {/* Bottom editorial headline & CTA row with clean separation */}
        <div className="flex flex-col justify-between gap-8 pb-6 sm:flex-row sm:items-end lg:px-8">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
              className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[.2em] ${
                isLight
                  ? 'border-[#0876e8]/30 bg-white/80 text-[#0b1220]/75 shadow-sm'
                  : 'border-[#258dff]/50 bg-[#0a162e]/70 text-white/70'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#43bcff] shadow-[0_0_10px_#43bcff]" /> ORIAN STUDIO / browser-native development
            </motion.div>
            <h1 className="font-mono text-[2.7rem] font-light leading-[.9] tracking-[-.07em] sm:text-6xl lg:text-[4.5rem]">
              <motion.span
                initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
                className="block"
              >
                Build without
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.65, delay: 0.36, ease: EASE }}
                className={`block bg-clip-text text-transparent ${
                  isLight
                    ? 'bg-gradient-to-r from-[#0b1220] via-[#0876e8] to-[#2563eb]'
                    : 'bg-gradient-to-r from-white via-[#55c4ff] to-[#245dff]'
                }`}
              >
                boundaries.
              </motion.span>
            </h1>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.44, ease: EASE }}
            className="max-w-[290px]"
          >
            <p className={`text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/65' : 'text-white/55'}`}>
              A complete Linux workstation, streamed to your browser. Your tools, your files, ready when you are.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <GlassLink to="/signup" className="rounded-full bg-[#1594ff] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_28px_rgba(21,148,255,.35)] transition hover:bg-[#5ab8ff]">
                Get started <ArrowUpRight size={13} className="ml-1 inline" />
              </GlassLink>
              <a
                href="#arcos"
                className={`rounded-full border px-4 py-2.5 text-xs transition ${
                  isLight
                    ? 'border-black/15 bg-white/75 text-[#0b1220]/75 hover:border-black/40 hover:text-[#0b1220]'
                    : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
                }`}
              >
                View ArcOS
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.56, ease: EASE }}
          className={`flex items-center justify-center gap-2 pt-1 font-mono text-[9px] uppercase tracking-[.22em] ${
            isLight ? 'text-[#0b1220]/45' : 'text-white/30'
          }`}
        >
          <ArrowDown size={12} className="animate-bounce" /> scroll to explore
        </motion.div>
      </div>
    </section>
  )
}

function FeatureSection() {
  const { isLight } = useTheme()
  return (
    <section
      id="features"
      data-nav={isLight ? 'light' : 'dark'}
      className={`relative overflow-hidden bg-transparent pb-12 pt-28 sm:pb-16 sm:pt-36 ${
        isLight ? 'text-[#0b1220]' : 'text-white'
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="grid gap-16 lg:grid-cols-[.8fr_1.2fr] lg:gap-28">
          <div>
            <Reveal delay={0}>
              <p className={`font-mono text-[10px] uppercase tracking-[.28em] ${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}`}>
                Intelligence with purpose
              </p>
            </Reveal>
            <Reveal delay={0.07}>
              <h2 className="mt-6 font-mono text-4xl font-light leading-[.92] tracking-[-.07em] sm:text-6xl">
                Everything<br />
                <span className={isLight ? 'text-[#0b1220]/35' : 'text-white/35'}>connected.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.14} blur={3}>
              <p className={`mt-6 max-w-sm text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/60' : 'text-white/45'}`}>
                Orian is designed around the way builders actually work: a focused surface, fast feedback, and a machine that does not get in your way.
              </p>
            </Reveal>
            <Reveal delay={0.22} scale={0.92} blur={4}>
              <OrianCoreSculpture />
            </Reveal>
          </div>
          <Reveal delay={0.14} blur={3}>
            <FeatureList items={features} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function ArcOSSection() {
  const { isLight } = useTheme()
  return (
    <section
      id="arcos"
      data-nav={isLight ? 'light' : 'dark'}
      className={`relative overflow-hidden border-b bg-transparent pb-28 pt-14 transition-colors duration-300 sm:pb-36 sm:pt-20 ${
        isLight ? 'border-black/10 text-[#0b1220]' : 'border-white/10 text-white'
      }`}
    >
      <div className="relative mx-auto max-w-6xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <Reveal delay={0}>
              <p className={`font-mono text-[10px] uppercase tracking-[.28em] ${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}`}>
                ArcOS / the visual layer
              </p>
            </Reveal>
            <Reveal delay={0.07}>
              <h2 className="mt-5 max-w-xl font-mono text-4xl font-light leading-[.92] tracking-[-.07em] sm:text-6xl">
                Your machine,<br />
                <span className={isLight ? 'text-[#0b1220]/35' : 'text-white/35'}>but everywhere.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.14} blur={3}>
            <p className={`max-w-xs text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/60' : 'text-white/45'}`}>
              A windowed desktop with a terminal, editor, dock, and the calm of knowing your environment is already there.
            </p>
          </Reveal>
        </div>
      </div>

      <Reveal delay={0.18} y={24} blur={3}>
        <div className="mx-auto max-w-[1600px]">
          <ArcOSMarquee />
        </div>
      </Reveal>
    </section>
  )
}

function ToolchainSection() {
  const { isLight } = useTheme()
  return (
    <section
      id="toolchains"
      data-nav={isLight ? 'light' : 'dark'}
      className={`bg-transparent py-28 sm:py-36 ${isLight ? 'text-[#0b1220]' : 'text-white'}`}
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <Reveal delay={0}>
              <p className={`font-mono text-[10px] uppercase tracking-[.28em] ${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}`}>
                Pre-installed / verified
              </p>
            </Reveal>
            <Reveal delay={0.07}>
              <h2 className="mt-5 font-mono text-4xl font-light tracking-[-.07em] sm:text-6xl">
                Start at the<br />
                <span className={isLight ? 'text-[#0b1220]/35' : 'text-white/35'}>interesting part.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.14} blur={3}>
            <p className={`max-w-xs text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/60' : 'text-white/45'}`}>
              The full toolchain is already mounted. No setup ritual before the actual work begins.
            </p>
          </Reveal>
        </div>
        <ToolchainTrack />
      </div>
    </section>
  )
}

const systemCards = [
  {
    tag: '01 / FOCUS',
    title: 'No setup tax.',
    body: 'Open a workspace and land exactly where the work starts.',
    action: 'Open workspace',
    to: '/signup',
  },
  {
    tag: '02 / MEMORY',
    title: 'Nothing forgotten.',
    body: 'Your packages, files, and config remain across every return.',
    action: 'View toolchains',
    href: '#toolchains',
  },
  {
    tag: '03 / RANGE',
    title: 'Any screen. Same machine.',
    body: 'Laptop, tablet, or borrowed computer—your workspace stays consistent.',
    action: 'Explore ArcOS',
    href: '#arcos',
  },
]

function SystemsSection() {
  const { isLight } = useTheme()
  return (
    <section
      className={`relative overflow-hidden border-y py-24 transition-colors duration-300 sm:py-32 ${
        isLight
          ? 'border-black/10 bg-transparent text-[#0b1220]'
          : 'border-white/10 bg-[#050914]/50 text-white'
      }`}
    >
      <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-[#1768ff]/10 blur-[90px]" />
      <div className="relative mx-auto max-w-6xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <Reveal delay={0}>
              <p className={`font-mono text-[10px] uppercase tracking-[.28em] ${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}`}>
                Orian Studio / operating layer
              </p>
            </Reveal>
            <Reveal delay={0.07}>
              <h2 className="mt-5 max-w-2xl font-mono text-4xl font-light leading-[.94] tracking-[-.07em] sm:text-6xl">
                Built for the<br />
                <span className={isLight ? 'text-[#0b1220]/35' : 'text-white/35'}>long session.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.14} blur={3}>
            <p className={`max-w-xs text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/60' : 'text-white/45'}`}>
              The details that make a remote environment feel like yours: speed, memory, focus, and a clear line back to the work.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {systemCards.map((card, idx) => {
            const inner = (
              <>
                {/* Translucent rising violet-to-blue gradient wash on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-y-6 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
                  style={{
                    background:
                      'linear-gradient(158deg, rgba(10, 18, 42, 0.08) 6%, rgba(30, 58, 168, 0.42) 46%, rgba(110, 52, 255, 0.78) 86%, rgba(64, 118, 255, 0.88) 100%)',
                  }}
                />
                {/* Soft bottom radial rim bloom */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#9d6bff]/0 via-[#7cb7ff]/90 to-[#439bff]/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />

                <div className="relative z-10 flex h-full flex-col justify-between transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                  <div>
                    <p className={`font-mono text-[10px] transition-colors duration-300 ${isLight ? 'text-[#0876e8] group-hover:text-[#bfe6ff]' : 'text-[#3aa5ff] group-hover:text-[#9ed8ff]'}`}>
                      {card.tag}
                    </p>
                    <p className={`mt-10 font-mono text-2xl font-light transition-colors duration-300 ${isLight ? 'text-[#0b1220] group-hover:text-white' : 'text-white'}`}>
                      {card.title}
                    </p>
                    <p className={`mt-3 text-sm leading-relaxed transition-colors duration-300 ${isLight ? 'text-[#0b1220]/60 group-hover:text-white/90' : 'text-white/45 group-hover:text-white/90'}`}>
                      {card.body}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.2em] text-white/0 transition-all duration-300 group-hover:text-white/90">
                    <span className="translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {card.action}
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="translate-y-2 opacity-0 transition-all delay-75 duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:opacity-100"
                    />
                  </div>
                </div>
              </>
            )

            const cardCls = isLight
              ? 'group relative block h-full overflow-hidden rounded-2xl border border-black/10 bg-white/80 p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#6f8eff]/45 hover:shadow-[0_24px_64px_-22px_rgba(92,72,255,0.45)]'
              : 'group relative block h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#6f8eff]/45 hover:shadow-[0_24px_64px_-22px_rgba(92,72,255,0.55)]'

            return (
              <motion.div
                key={card.tag}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: 0.06 + idx * 0.1, ease: EASE }}
                className="h-full"
              >
                {card.to ? (
                  <Link to={card.to} data-cursor-label={card.action} className={cardCls}>
                    {inner}
                  </Link>
                ) : (
                  <a href={card.href} data-cursor-label={card.action} className={cardCls}>
                    {inner}
                  </a>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function CompareSection() {
  const { isLight } = useTheme()
  const rows = [
    ['Setup time', 'hours', 'seconds'],
    ['Hardware', 'your laptop', 'any browser'],
    ['Environment', 'fragile', 'isolated'],
    ['Project state', 'manual', 'persistent'],
  ]
  return (
    <section
      id="why"
      data-nav="light"
      className={`relative py-28 text-black sm:py-36 ${
        isLight ? 'border-b border-black/10 bg-white/80' : 'bg-[#f6f7f4]'
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <Reveal delay={0}>
              <p className="font-mono text-[10px] uppercase tracking-[.28em] text-[#0876e8]">Why Orian</p>
            </Reveal>
            <Reveal delay={0.07}>
              <h2 className="mt-5 font-mono text-4xl font-light leading-[.92] tracking-[-.07em] sm:text-6xl">
                Less machine.<br />
                <span className="text-black/30">More momentum.</span>
              </h2>
            </Reveal>
          </div>
          <div className="border-t border-black/15">
            {rows.map(([label, old, next], idx) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group relative grid grid-cols-[1fr_.7fr_.8fr] items-center gap-3 border-b border-black/10 py-5 pl-3 pr-2 font-mono text-xs transition-colors duration-300 hover:bg-[#0876e8]/[0.04]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-0 top-1 w-[2px] origin-top scale-y-0 bg-gradient-to-b from-[#7c4dff] via-[#0876e8] to-[#3aa5ff] transition-transform duration-300 group-hover:scale-y-100"
                />
                <span className="font-semibold transition-transform duration-300 group-hover:translate-x-1">{label}</span>
                <span className="text-black/35 transition-colors duration-300 group-hover:text-black/50">{old}</span>
                <span className="flex items-center gap-2 text-[#0876e8] transition-transform duration-300 group-hover:translate-x-0.5">
                  <Check size={14} />
                  {next}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function PageTorch() {
  const { isLight } = useTheme()
  const layerRef = useRef(null)

  useEffect(() => {
    const el = layerRef.current
    if (!el) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const state = {
      targetX: window.innerWidth / 2,
      targetY: window.innerHeight * 0.42,
      curX: window.innerWidth / 2,
      curY: window.innerHeight * 0.42,
      rafId: 0,
    }

    const apply = () => {
      const docX = state.curX + window.scrollX
      const docY = state.curY + window.scrollY
      el.style.setProperty('--ptx', `${docX.toFixed(1)}px`)
      el.style.setProperty('--pty', `${docY.toFixed(1)}px`)
    }

    apply()

    const step = () => {
      const dx = state.targetX - state.curX
      const dy = state.targetY - state.curY
      if (Math.hypot(dx, dy) < 0.4) {
        state.curX = state.targetX
        state.curY = state.targetY
        apply()
        state.rafId = 0
        return
      }
      state.curX += dx * 0.34
      state.curY += dy * 0.34
      apply()
      state.rafId = requestAnimationFrame(step)
    }

    const wake = () => {
      if (!state.rafId && !reduced) {
        state.rafId = requestAnimationFrame(step)
      }
    }

    const onMove = (e) => {
      state.targetX = e.clientX
      state.targetY = e.clientY
      if (reduced) {
        state.curX = e.clientX
        state.curY = e.clientY
        apply()
      } else {
        wake()
      }
    }

    const onScroll = () => apply()

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('scroll', onScroll)
      if (state.rafId) cancelAnimationFrame(state.rafId)
    }
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-glass-ignore="true"
      className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
    >
      {/* Lighter airy radial beam following cursor everywhere on page */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(circle 165px at var(--ptx, 50%) var(--pty, 360px), rgba(19, 140, 255, 0.08), transparent 72%), radial-gradient(circle 400px at var(--ptx, 50%) var(--pty, 360px), rgba(56, 189, 248, 0.065), rgba(19, 140, 255, 0.015) 54%, transparent 80%)'
            : 'radial-gradient(circle 165px at var(--ptx, 50%) var(--pty, 360px), rgba(225, 246, 255, 0.085), transparent 72%), radial-gradient(circle 400px at var(--ptx, 50%) var(--pty, 360px), rgba(58, 175, 255, 0.095), rgba(21, 120, 255, 0.025) 54%, transparent 80%)',
        }}
      />
    </div>
  )
}

export default function Landing() {
  const { isLight } = useTheme()
  return (
    <MotionConfig reducedMotion="user">
      <div className={`relative isolate transition-colors duration-300 ${isLight ? 'bg-[#f4f7fc]' : 'bg-black'}`}>
        <ScanlineWaveBg />
        <PageTorch />
        <Cursor />
        <div className="relative z-10">
          <Nav />
          <main>
            <Hero />
            <SignalMarquee />
            <FeatureSection />
            <SignalTracesDivider />
            <ArcOSSection />
            <ToolchainSection />
            <SystemsSection />
            <CompareSection />
          </main>
          <div className="relative overflow-hidden">
            <FooterPrismCanvas />
            <section
              data-nav={isLight ? 'light' : 'dark'}
              className={`relative z-10 bg-transparent py-24 text-center sm:py-32 ${
                isLight ? 'text-[#0b1220]' : 'text-white'
              }`}
            >
              <div
                className={`pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full blur-[100px] ${
                  isLight ? 'bg-[#1594ff]/15' : 'bg-[#086eff]/20'
                }`}
              />
              <div className="relative mx-auto max-w-3xl px-6">
                <Reveal delay={0} y={14} blur={2}>
                  <Zap size={22} className={`mx-auto ${isLight ? 'text-[#0876e8]' : 'text-[#3aa5ff]'}`} />
                </Reveal>
                <Reveal delay={0.06} y={14} blur={2}>
                  <p className={`mt-2 font-mono text-[10px] uppercase tracking-[.42em] ${isLight ? 'text-[#0b1220]/45' : 'text-white/30'}`}>
                    ORIAN STUDIO / FINAL SIGNAL
                  </p>
                </Reveal>
                <Reveal delay={0.12} y={22} blur={5}>
                  <h2 className="mt-7 font-mono text-5xl font-light leading-[.9] tracking-[-.08em] sm:text-7xl">
                    The next screen<br />
                    <span className={isLight ? 'text-[#0b1220]/35' : 'text-white/35'}>is yours.</span>
                  </h2>
                </Reveal>
                <Reveal delay={0.18} y={16} blur={3}>
                  <p className={`mx-auto mt-7 max-w-sm text-sm leading-relaxed ${isLight ? 'text-[#0b1220]/60' : 'text-white/45'}`}>
                    Open the machine your work deserves.
                  </p>
                </Reveal>
                <Reveal delay={0.24} y={16} blur={2}>
                  <GlassLink
                    to="/signup"
                    className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#1594ff] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(21,148,255,.3)] transition hover:bg-[#5ab8ff]"
                  >
                    Launch Orian <ArrowUpRight size={15} />
                  </GlassLink>
                </Reveal>
              </div>
            </section>
            <OrianFooter />
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}
