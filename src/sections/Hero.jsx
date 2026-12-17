import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, ChevronDown, Cloud, Sparkles, Zap } from 'lucide-react'
import Button from '../components/Button.jsx'
import HeroDemo from './HeroDemo.jsx'

const LETTERS = ['O', 'R', 'I', 'A', 'N']
const chips = ['No local install', 'Persistent containers', 'GUI apps via VNC']
const LENS_RADIUS = 170

export default function Hero() {
  const bgRef = useRef(null)
  const [lens, setLens] = useState({ x: -999, y: -999, on: false })
  const [scales, setScales] = useState(() => Array(LETTERS.length).fill(1))
  const letterRefs = useRef([])

  const onBgMove = (e) => {
    const r = bgRef.current?.getBoundingClientRect()
    if (!r) return
    setLens({ x: e.clientX - r.left, y: e.clientY - r.top, on: true })
  }
  const onBgLeave = () => setLens((l) => ({ ...l, on: false }))
  const onTitleMove = (e) => {
    setScales(letterRefs.current.map((el) => {
      if (!el) return 1
      const r = el.getBoundingClientRect()
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
      return d >= LENS_RADIUS ? 1 : 1 + 0.26 * Math.cos((d / LENS_RADIUS) * (Math.PI / 2)) ** 2
    }))
  }
  const onTitleLeave = () => setScales(Array(LETTERS.length).fill(1))
  const maskStyle = lens.on
    ? { WebkitMaskImage: `radial-gradient(${LENS_RADIUS}px circle at ${lens.x}px ${lens.y}px, black 25%, transparent 72%)`, maskImage: `radial-gradient(${LENS_RADIUS}px circle at ${lens.x}px ${lens.y}px, black 25%, transparent 72%)` }
    : { opacity: 0 }

  return (
    <section ref={bgRef} data-nav="dark" onMouseMove={onBgMove} onMouseLeave={onBgLeave} className="grid-bg-light aurora relative overflow-hidden pb-16 pt-32 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_28%,rgba(251,251,247,0.25),#FBFBF7_100%)]" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full border border-cyan/20 bg-cyan/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-28 top-56 h-80 w-80 rounded-full border border-ember/10 bg-ember/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={maskStyle}><div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, rgba(11,11,12,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,11,12,0.16) 1px, transparent 1px)', backgroundSize: '64px 64px' }} /></div>
      <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={{ opacity: lens.on ? 1 : 0, background: `radial-gradient(${LENS_RADIUS}px circle at ${lens.x}px ${lens.y}px, transparent 74%, rgba(255,106,42,0.45) 82%, transparent 90%)` }} />

      <div className="relative mx-auto max-w-content px-6 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/65 px-4 py-1.5 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-green" /></span>
            <span className="text-xs font-medium tracking-wide text-ink/70">Your cloud workstation is ready</span>
            <ChevronDown size={13} className="rotate-[-90deg] text-ink/30" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 0.61, 0.36, 1] }}>
            <h1 onMouseMove={onTitleMove} onMouseLeave={onTitleLeave} className="mt-9 cursor-default select-none font-display text-[22vw] font-bold leading-[0.86] tracking-[-0.055em] text-ink sm:text-[9rem] lg:text-[12.5rem]">
              {LETTERS.map((ch, i) => <motion.span key={i} ref={(el) => (letterRefs.current[i] = el)} animate={{ scale: scales[i] }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className={`inline-block origin-bottom ${i === 2 ? 'text-outline-thick px-[0.02em]' : ''}`}>{ch}</motion.span>)}
              <span className="ml-2 inline-block align-top font-mono text-[0.16em] font-normal tracking-[0.2em] text-ember sm:ml-4">/01</span>
            </h1>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.26 }} className="mt-6 flex items-center justify-center gap-4 sm:gap-7">
            <span className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-ember/70 sm:block" />
            <span className="font-mono text-[11px] uppercase tracking-[0.5em] text-ink/65 [text-indent:0.5em] sm:text-sm">Build without boundaries</span>
            <span className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-ember/70 sm:block" />
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.34 }} className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-ink/60 sm:text-lg">A complete Linux development environment that lives in your browser. Open your terminal, launch a GUI app, and keep every file exactly where you left it.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.4 }} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button to="/signup" variant="solid" size="lg">Launch your workspace<ArrowUpRight size={17} /></Button>
            <Button href="#arcos" variant="outline" size="lg"><Cloud size={16} />Explore ArcOS</Button>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.52 }} className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {chips.map((c) => <span key={c} className="flex items-center gap-1.5 text-xs text-ink/50"><Check size={13} className="text-green" />{c}</span>)}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.5, ease: [0.22, 0.61, 0.36, 1] }} className="mx-auto mt-16 max-w-4xl">
          <div className="relative">
            <div aria-hidden className="absolute -inset-5 rounded-[2rem] bg-gradient-to-r from-ember/10 via-transparent to-cyan/10 blur-2xl" />
            <div className="relative rounded-[1.4rem] border border-ink/10 bg-white/45 p-1 shadow-[0_34px_90px_-38px_rgba(11,11,12,0.45)] backdrop-blur-sm"><HeroDemo /></div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-center font-mono text-[10px] tracking-wide text-ink/35"><Zap size={11} className="text-ember" />live preview · your workspace booting up right now</div>
        </motion.div>
      </div>
    </section>
  )
}
