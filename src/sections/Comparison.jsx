import { Check, X } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'

const rows = [
  { label: 'Setup time', typical: 'Hours', studio: 'Seconds' },
  { label: 'GUI apps (Android Studio, Blender)', typical: 'Buy separate licenses or RDP', studio: 'Built in, streamed' },
  { label: 'Environment persistence', typical: 'Ephemeral or manual', studio: 'Automatic per-user container' },
  { label: 'Isolation from your laptop', typical: 'None — runs locally', studio: 'Fully sandboxed server-side' },
  { label: 'Works on any device', typical: 'Needs powerful local hardware', studio: 'Any browser, any OS, even tablet' },
]

export default function Comparison() {
  return (
    <section id="why" data-nav="dark" className="bg-paper">
      <div className="mx-auto max-w-content px-6 py-24 lg:px-12 lg:py-32">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Reveal><p className="flex items-center gap-3 font-mono text-xs tracking-[0.35em] text-ink/45"><span className="h-px w-10 bg-ember" />WHY ORIANS</p></Reveal>
            <Reveal delay={0.08}><h2 className="mt-6 max-w-xl font-display text-3xl font-bold tracking-tight sm:text-4xl">Ditch the "works on my laptop" excuse<span className="text-ember">.</span></h2></Reveal>
          </div>
          <Reveal delay={0.14}><p className="max-w-sm text-sm leading-relaxed text-ink/55">Local dev environments rot. Libraries conflict. Your teammate's Mac setup breaks on your Linux box. Studio eliminates all of it.</p></Reveal>
        </div>
        <div className="mt-14 hidden grid-cols-[minmax(0,1fr)_260px_260px] gap-4 md:grid">
          <span />
          <span className="pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ink/40">Typical local setup</span>
          <span className="flex items-center gap-2 pb-2 pl-5 font-mono text-[10px] uppercase tracking-[0.25em] text-ink"><span className="h-1.5 w-1.5 rotate-45 bg-ember" />Orians</span>
        </div>
        <div className="space-y-3">
          {rows.map((row, i) => (
            <Reveal key={row.label} delay={i * 0.07} y={18}>
              <div className="group grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_260px_260px]">
                <p className="flex items-center gap-4 py-3 text-sm font-medium md:py-0">
                  <span className="font-mono text-[11px] font-normal text-ink/30 transition-colors group-hover:text-ember">{String(i + 1).padStart(2, '0')}</span>
                  {row.label}
                </p>
                <div className="flex items-center rounded-xl border border-linelight bg-white px-5 py-4 text-ink/45 text-sm">{row.typical}</div>
                <div className="relative flex items-center overflow-hidden rounded-xl bg-ink px-5 py-4 text-paper text-sm shadow-lg shadow-ink/15">
                  <span aria-hidden className="absolute left-0 top-0 h-full w-[3px] bg-ember" />
                  {row.studio}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
