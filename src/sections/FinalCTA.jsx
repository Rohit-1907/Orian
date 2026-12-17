import { ArrowUpRight } from 'lucide-react'
import Button from '../components/Button.jsx'
import Reveal from '../components/Reveal.jsx'

export default function FinalCTA() {
  return (
    <section data-nav="light" className="grid-bg-dark relative overflow-hidden bg-ink text-paper">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-64 w-[46rem] -translate-x-1/2 rounded-full opacity-50 blur-3xl" style={{ background: 'radial-gradient(50% 50% at 50% 50%, rgba(255,106,42,0.16), transparent 70%)' }} />
      <div className="relative mx-auto max-w-content px-6 py-28 text-center lg:px-12 lg:py-36">
        <Reveal>
          <p className="flex items-center justify-center gap-3 font-mono text-xs tracking-[0.35em] text-paper/45"><span className="h-px w-10 bg-ember" />ONE CLICK<span className="h-px w-10 bg-ember" /></p>
        </Reveal>
        <Reveal delay={0.1}><h2 className="mx-auto mt-8 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">Your machine.<br />Your tools<span className="text-ember">.</span><br />Your browser<span className="text-outline">.</span></h2></Reveal>
        <Reveal delay={0.14}><p className="mx-auto mt-6 max-w-md leading-relaxed text-paper/55">No installs. No config rot. No "it works on my machine." Just a terminal, your code, and every toolchain ready to go.</p></Reveal>
        <Reveal delay={0.2}><div className="mt-10 flex flex-wrap items-center justify-center gap-3"><Button to="/signup" variant="white" size="lg">Start building free<ArrowUpRight size={16} /></Button></div></Reveal>
        <Reveal delay={0.26}><p className="mt-6 font-mono text-[11px] tracking-wide text-paper/35">no credit card · spins up in seconds</p></Reveal>
      </div>
    </section>
  )
}
