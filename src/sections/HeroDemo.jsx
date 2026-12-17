import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, FileCode, TerminalSquare } from 'lucide-react'

const STEPS = [
  { icon: TerminalSquare, action: 'compiling', text: 'g++ main.cpp -o app', color: 'text-paper/90' },
  { icon: FileCode, action: 'editing', text: 'src/main.rs — 247 lines', color: 'text-ember' },
  { icon: Bot, action: 'reviewing', text: 'PR #42: add auth middleware', color: 'text-paper/55' },
]

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-ember" />
    </span>
  )
}

const TERM_LINES = [
  '$ arcdev start',
  '[ok] container orian-dev-4f2a resumed',
  '[ok] python 3.12 · node 22 · rust 1.82 · openjdk 21 · blender 4.2',
  '$ cd ~/workspace && cargo build',
  '   Compiling my-project v0.1.0',
  '    Finished release [optimized] target(s) in 12.43s',
]

export default function HeroDemo() {
  const [stepIdx, setStepIdx] = useState(0)
  const [typed, setTyped] = useState('')

  useEffect(() => { const id = setInterval(() => setStepIdx((i) => (i + 1) % STEPS.length), 2900); return () => clearInterval(id) }, [])

  useEffect(() => {
    let li = 0, ci = 0, out = '', t
    const tick = () => {
      if (li >= TERM_LINES.length) { t = setTimeout(() => { li = 0; ci = 0; out = ''; setTyped(''); tick() }, 2400); return }
      const line = TERM_LINES[li]
      if (ci <= line.length) { setTyped(out + line.slice(0, ci)); ci++; t = setTimeout(tick, 36) }
      else { out += line + '\n'; li++; ci = 0; t = setTimeout(tick, 380) }
    }
    tick()
    return () => clearTimeout(t)
  }, [])

  const step = STEPS[stepIdx]
  const termLines = typed.split('\n').filter((l) => l !== '')

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/15 shadow-2xl shadow-ink/10">
      {/* device header */}
      <div className="flex h-9 items-center justify-center border-b border-ink/10 bg-cream">
        <span className="h-4 w-16 rounded-full bg-linelight" />
        <span className="absolute right-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink/35">
          <LiveDot />ArcOS live
        </span>
      </div>
      <div className="grid md:grid-cols-[1.1fr_1fr]">
        {/* activity pane */}
        <div className="bg-coal p-5 text-paper sm:p-6">
          <div className="flex items-center justify-between border-b border-linedark pb-3">
            <span className="font-mono text-[11px] tracking-[0.3em] text-paper/50">WORKSPACE</span>
            <span className="font-mono text-[10px] text-paper/40">3 files open</span>
          </div>
          <div className="mt-5 flex h-40 flex-col justify-between sm:h-44">
            <AnimatePresence mode="wait">
              <motion.div key={stepIdx} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.98 }} transition={{ duration: 0.35 }}>
                <span className={`inline-flex items-center gap-2 rounded-full border border-paper/25 bg-smoke px-3 py-1 font-mono text-[11px] ${step.color}`}>
                  <step.icon size={12} />{step.action}
                </span>
                <p className="mt-4 font-mono text-sm text-paper/80">{step.text}</p>
                <p className="mt-2 font-mono text-[11px] text-paper/40">simulated — running on your ArcOS container</p>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-1.5">
              {STEPS.map((_, i) => (<span key={i} className={`h-1 rounded-full transition-all duration-300 ${i === stepIdx ? 'w-6 bg-paper' : 'w-2 bg-paper/25'}`} />))}
            </div>
          </div>
        </div>
        {/* terminal pane */}
        <div className="border-t border-linedark bg-ink p-5 font-mono text-[12px] leading-relaxed text-paper sm:p-6 md:border-l md:border-t-0">
          <div className="flex items-center justify-between border-b border-linedark pb-3">
            <span className="tracking-[0.3em] text-paper/50">TERMINAL</span>
            <span className="text-[10px] uppercase tracking-widest text-paper/45">arsh</span>
          </div>
          <div className="mt-4 h-40 whitespace-pre-wrap sm:h-44">
            {termLines.map((line, i) => (
              <p key={i} className={line.startsWith('$') ? 'text-paper' : line.startsWith('[') || line.startsWith('    Finished') ? 'text-ember' : line.includes('Compiling') ? 'text-paper/70' : 'text-paper/45'}>{line}</p>
            ))}
            <span className="cursor-blink mt-1 inline-block h-3.5 w-2 bg-paper" />
          </div>
        </div>
      </div>
    </div>
  )
}
