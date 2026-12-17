import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileCode, FolderOpen, GitBranch, Layers, Maximize2, MonitorPlay, MousePointer2, Pause, Play, Settings as Cog, TerminalSquare, Volume2 } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import Button from '../components/Button.jsx'

const DURATION = 18
const SCENE_LEN = DURATION / 3

const apps = [
  { icon: TerminalSquare, label: 'Terminal', color: 'from-[#26262b] to-[#121214] text-paper/85' },
  { icon: Layers, label: 'VS Code', color: 'from-[#1b1b20] to-[#0d0d10] text-paper/85' },
  { icon: MonitorPlay, label: 'Android Studio', color: 'from-[#202024] to-[#101012] text-paper/85' },
  { icon: FolderOpen, label: 'Blender', color: 'from-[#242429] to-[#111114] text-paper/85' },
  { icon: GitBranch, label: 'Git', color: 'from-[#1a1a1e] to-[#0d0d10] text-paper/70' },
  { icon: Cog, label: 'System', color: 'from-[#1a1a1e] to-[#0d0d10] text-paper/70' },
]

const scenes = [
  { label: '01 · desktop' },
  { label: '02 · terminal' },
  { label: '03 · editor' },
]

const TERM_LINES = [
  { text: '$ arcdev start', cls: 'text-paper' },
  { text: '[ok] container orian-dev-4f2a resumed', cls: 'text-ember' },
  { text: '$ cd ~/workspace && cargo run', cls: 'text-paper' },
  { text: '   Compiling my-app v0.1.0', cls: 'text-paper/55' },
  { text: '    Finished dev in 1.84s', cls: 'text-ember' },
  { text: '     Running `target/debug/my-app`', cls: 'text-paper/45' },
  { text: '[ok] listening on :8080 — 60fps stream up', cls: 'text-paper' },
]

const CODE = [
  [['use', 'text-paper'], [' orian', 'text-paper/75'], ['::', 'text-paper/30'], ['workspace', 'text-paper/70'], [';', 'text-paper/30']],
  [],
  [['fn', 'text-paper'], [' main', 'text-paper'], ['() {', 'text-paper/50']],
  [['  let mut ws', 'text-paper/85'], [' = ', 'text-paper/40'], ['Workspace', 'text-paper/70'], ['::', 'text-paper/30'], ['boot', 'text-paper/70'], ['()?;', 'text-paper/50']],
  [['  ws', 'text-paper/85'], ['.', 'text-paper/40'], ['install', 'text-paper/70'], ['(&[', 'text-paper/50'], ['"rust"', 'text-paper/70'], [', ', 'text-paper/40'], ['"docker"', 'text-paper/70'], [']);', 'text-paper/50']],
  [['  ws', 'text-paper/85'], ['.', 'text-paper/40'], ['persist', 'text-paper/70'], ['(', 'text-paper/50'], ['true', 'text-paper'], [');', 'text-paper/50']],
  [['  println!', 'text-paper/70'], ['(', 'text-paper/50'], ['"ready in 2.4s"', 'text-paper/70'], [');', 'text-paper/50']],
  [['}', 'text-paper/50']],
]

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function DesktopScene() {
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #1c1c22 0%, #0b0b0c 55%, #241510 100%)' }}>
      <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
      <div className="relative grid h-full grid-cols-3 content-center gap-2 px-5 sm:grid-cols-6 sm:gap-3 sm:px-8">
        {apps.map((a, i) => (
          <motion.div key={a.label} initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.09, type: 'spring', stiffness: 240, damping: 20 }} className="flex flex-col items-center gap-1.5">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:h-12 sm:w-12 sm:rounded-xl ${a.color}`}><a.icon size={17} /></span>
            <span className="hidden font-mono text-[9px] text-paper/55 sm:block">{a.label}</span>
          </motion.div>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-2 backdrop-blur">
        {apps.slice(0, 5).map((a, i) => (<span key={a.label} className={`h-1.5 w-1.5 rounded-full ${i === 0 ? 'bg-paper' : 'bg-paper/35'}`} />))}
      </motion.div>
      <motion.div aria-hidden initial={{ x: 40, y: 130 }} animate={{ x: [40, 150, 96, 178], y: [130, 74, 108, 62] }} transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut' }} className="absolute left-0 top-0">
        <MousePointer2 size={15} className="fill-paper text-ink" />
      </motion.div>
    </div>
  )
}

function TerminalScene() {
  return (
    <div className="absolute inset-0 flex flex-col bg-ink">
      <div className="flex items-center gap-2 border-b border-linedark bg-coal px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-white/25" />
        <span className="h-2 w-2 rounded-full bg-white/40" />
        <span className="h-2 w-2 rounded-full bg-white/55" />
        <span className="ml-2 font-mono text-[9px] uppercase tracking-widest text-paper/40">arsh — orian-dev-4f2a</span>
      </div>
      <div className="flex-1 space-y-1 px-4 py-3 font-mono text-[10px] leading-relaxed sm:text-[12px]">
        {TERM_LINES.map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.55 }} className={l.cls}>{l.text}</motion.p>
        ))}
        <p className="text-paper">$ <span className="cursor-blink inline-block h-3 w-1.5 translate-y-0.5 bg-paper" /></p>
      </div>
    </div>
  )
}

function EditorScene() {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#0e0e11]">
      <div className="flex items-center gap-2 border-b border-linedark bg-coal px-3 py-1.5 font-mono text-[9px] text-paper/50">
        <FileCode size={11} className="text-paper/70" />
        <span className="rounded-t bg-[#0e0e11] px-2 py-1 text-paper/85">main.rs</span>
        <span className="px-2 py-1 text-paper/35">workspace.toml</span>
        <span className="ml-auto hidden text-paper/30 sm:inline">src · orian</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="hidden w-28 shrink-0 border-r border-linedark px-2 py-2 font-mono text-[9px] text-paper/40 sm:block">
          {['src', '  main.rs', '  lib.rs', 'Cargo.toml', 'README.md'].map((f) => (
            <p key={f} className={`truncate py-1 ${f.includes('main') ? 'text-paper' : ''}`}>{f}</p>
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-1 px-3 py-2 font-mono text-[10px] leading-relaxed sm:text-[11.5px]">
          {CODE.map((line, i) => (
            <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.35 }} className="flex gap-3 whitespace-nowrap">
              <span className="select-none text-right text-paper/25">{i + 1}</span>
              <span className="truncate">{line.length === 0 ? ' ' : line.map(([t, c], j) => (<span key={j} className={c}>{t}</span>))}</span>
            </motion.p>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between bg-ember px-3 py-1 font-mono text-[9px] font-semibold text-ink">
        <span>main* · rust-analyzer</span>
        <span className="hidden sm:inline">Ln 8, Col 2 · UTF-8</span>
      </div>
    </div>
  )
}

export default function ArcOSShowcase() {
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(0)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setT((prev) => {
        const next = Math.round((prev + 0.1) * 10) / 10
        return next >= DURATION ? 0 : next
      })
    }, 100)
    return () => clearInterval(id)
  }, [playing])

  const sceneIdx = Math.min(2, Math.floor(t / SCENE_LEN))
  const pct = `${(t / DURATION) * 100}%`

  const onSeek = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    setT(Math.round(ratio * DURATION * 10) / 10)
  }

  return (
    <section id="arcos" data-nav="light" className="grid-bg-dark bg-ink text-paper">
      <div className="mx-auto max-w-content px-6 py-24 lg:px-12 lg:py-32">
        <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-xs tracking-[0.35em] text-paper/45"><span className="h-px w-10 bg-ember" />THE OPERATING SYSTEM</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-6 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">ArcOS<span className="text-ember">.</span><br />A desktop<span className="text-outline">,<br />not a dashboard.</span></h2>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-7 max-w-md leading-relaxed text-paper/60">ArcOS is the desktop environment that runs inside your Studio machine. It boots in seconds, gives you draggable windows, a working terminal, and every dev tool — all streamed to your browser.</p>
            </Reveal>
            <Reveal delay={0.22}>
              <div className="mt-6 space-y-3 font-mono text-[11px] text-paper/50">
                <p>+ drag-and-drop windows with traffic-light controls</p>
                <p>+ working terminal (touch, rm, ls, cargo, gcc…)</p>
                <p>+ GUI apps: VS Code, Android Studio, Blender — streamed in real time</p>
                <p>+ right-click context menu, dock, wallpapers</p>
              </div>
            </Reveal>
            <Reveal delay={0.28}>
              <Button to="/signup" variant="white" size="lg" className="mt-10">Try ArcOS free<MonitorPlay size={17} /></Button>
            </Reveal>
          </div>

          <motion.div initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.75 }} className="relative">
            {/* ambient glow */}
            <div aria-hidden className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] opacity-70 blur-3xl" style={{ background: 'radial-gradient(60% 60% at 50% 55%, rgba(255,255,255,0.10), transparent 70%)' }} />

            {/* player shell */}
            <div className="rounded-[26px] border border-white/10 bg-gradient-to-b from-[#17171b] to-[#0a0a0c] p-2.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
              {/* window chrome */}
              <div className="flex items-center gap-2 px-2 pb-2.5">
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/55" />
                </span>
                <span className="flex-1 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-paper/40">arcos — session capture</span>
                <span className="flex items-center gap-1.5 rounded-full border border-ember/50 bg-ember/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ember">
                  <span className={`h-1.5 w-1.5 rounded-full bg-ember ${playing ? 'animate-pulse' : 'opacity-40'}`} />live
                </span>
              </div>

              {/* screen with overlaid controls */}
              <div className="relative overflow-hidden rounded-2xl bg-ink ring-1 ring-white/10">
                <div className="relative aspect-video">
                  <AnimatePresence mode="wait">
                    <motion.div key={sceneIdx} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} className="absolute inset-0">
                      {sceneIdx === 0 ? <DesktopScene /> : sceneIdx === 1 ? <TerminalScene /> : <EditorScene />}
                    </motion.div>
                  </AnimatePresence>

                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.035) 0 1px, transparent 1px 3px)' }} />
                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />

                  {/* HUD */}
                  <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-paper/75 backdrop-blur">
                    <span className={`h-1.5 w-1.5 rounded-full bg-ember ${playing ? 'animate-pulse' : 'opacity-40'}`} />
                    {playing ? 'rec' : 'paused'}
                    <span className="tabular-nums text-paper/50">{fmt(t)}</span>
                  </div>
                  <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-paper/50 backdrop-blur">{scenes[sceneIdx].label}</span>

                  {!playing && (
                    <button onClick={() => setPlaying(true)} aria-label="Play" className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-paper backdrop-blur-md transition-transform hover:scale-110">
                      <Play size={24} className="ml-1" fill="currentColor" />
                    </button>
                  )}

                  {/* floating glass control bar */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
                    <div onClick={onSeek} role="presentation" className="group relative h-5 cursor-pointer">
                      <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-white/20" />
                      <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-ember" style={{ width: pct }} />
                      {/* chapter ticks */}
                      {[1, 2].map((n) => (
                        <span key={n} className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/30" style={{ left: `${(n / 3) * 100}%` }} />
                      ))}
                      <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper shadow transition-transform group-hover:scale-125" style={{ left: pct }} />
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ember text-ink shadow-lg shadow-ember/30 transition-transform hover:scale-105">
                        {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} className="ml-0.5" fill="currentColor" />}
                      </button>
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-paper/70">{fmt(t)} <span className="text-paper/35">/ {fmt(DURATION)}</span></span>
                      <div className="ml-auto hidden gap-1 sm:flex">
                        {scenes.map((s, i) => (
                          <button key={s.label} type="button" onClick={() => setT(i * SCENE_LEN)} className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em] transition-colors ${sceneIdx === i ? 'border-ember/50 bg-ember/15 text-ember' : 'border-white/10 bg-black/40 text-paper/45 hover:text-paper/80'}`}>{s.label}</button>
                        ))}
                      </div>
                      <Volume2 size={14} className="hidden shrink-0 text-paper/55 sm:block" />
                      <Maximize2 size={13} className="hidden shrink-0 text-paper/55 sm:block" />
                    </div>
                  </div>
                </div>
              </div>

              {/* deck under the screen */}
              <div className="flex items-center justify-between px-2 pt-3 pb-1 font-mono text-[10px] text-paper/35">
                <span>1080p · 60 fps · h.264</span>
                <span className="tracking-[0.2em] uppercase">live from container orian-dev-4f2a</span>
              </div>
            </div>
            <p className="mt-4 text-center font-mono text-[10px] text-paper/30">unscripted capture · windows are draggable · apps are real · everything streams live</p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
