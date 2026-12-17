import { ArrowUpRight, Container, HardDrive, Layers, MonitorPlay, TerminalSquare, Wifi } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'

const features = [
  { icon: TerminalSquare, title: 'Full shell access', tag: 'shell', body: 'Real Linux terminal with your full toolchain. No restricted sandbox — this is a real machine.', meta: 'arsh · zsh · bash' },
  { icon: MonitorPlay, title: 'GUI apps, streamed', tag: 'display', body: 'Android Studio, Blender, any X11 app — runs on the server, streams to your tab via noVNC.', meta: '60fps · 1080p' },
  { icon: Container, title: 'Isolated containers', tag: 'runtime', body: 'One Docker container per user. Your files, your config, your mess. Nothing shared.', meta: 'docker · per-user' },
  { icon: HardDrive, title: 'Persistent storage', tag: 'volumes', body: 'Close the tab, stop the container, come back next week. Everything picks up where you left it.', meta: '200gb · snapshot' },
  { icon: Layers, title: 'Pre-installed tools', tag: 'image', body: 'Python, Node, Rust, Java, C/C++, Android SDK, Docker — all verified and ready on boot.', meta: '17 packages' },
  { icon: Wifi, title: 'Zero latency feel', tag: 'network', body: 'WebSocket-bridged streams, not a clunky VDI. Terminal input is near-instant. GUI is 60fps.', meta: '<40ms round-trip' },
]

export default function Features() {
  return (
    <section id="features" data-nav="light" className="relative bg-ink text-paper">
      <div className="mx-auto max-w-content px-6 py-24 lg:px-12 lg:py-32">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-xs tracking-[0.35em] text-paper/45"><span className="h-px w-10 bg-ember" />WHAT YOU GET</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-7 max-w-xl font-display text-3xl font-bold tracking-tight sm:text-5xl">Everything your laptop has<span className="text-ember">.</span><br />minus the fan noise<span className="text-outline">.</span></h2>
            </Reveal>
          </div>
          <Reveal delay={0.14}>
            <p className="max-w-[16rem] font-mono text-[11px] leading-relaxed text-paper/40">spec sheet, not a feature grid —<br />every line is a real capability of your container</p>
          </Reveal>
        </div>

        <div className="mt-16 border-t border-linedark">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05} y={16}>
              <div className="group relative grid grid-cols-1 items-baseline gap-x-8 gap-y-3 overflow-hidden border-b border-linedark py-7 transition-colors duration-300 hover:bg-smoke/60 md:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1.15fr)_auto] md:py-8">
                <span aria-hidden className="absolute left-0 top-0 h-full w-[3px] origin-left scale-x-0 bg-ember transition-transform duration-500 ease-out group-hover:scale-x-100" />

                <span className="font-display text-4xl font-bold leading-none text-paper/15 transition-colors duration-300 group-hover:text-ember/80 md:text-5xl">0{i + 1}</span>

                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper/35 transition-colors duration-300 group-hover:text-ember">{f.tag}</span>
                  <h3 className="flex items-center gap-3 font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                    <f.icon size={20} className="shrink-0 text-ember" />
                    {f.title}
                  </h3>
                </div>

                <p className="max-w-xl text-[15px] leading-relaxed text-paper/55 transition-colors duration-300 group-hover:text-paper/85">{f.body}</p>

                <div className="flex items-center gap-3 md:flex-col md:items-end md:gap-2">
                  <span className="whitespace-nowrap font-mono text-[11px] text-paper/40 transition-colors duration-300 group-hover:text-paper/70">{f.meta}</span>
                  <ArrowUpRight size={15} className="hidden text-paper/25 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ember md:block" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-8 font-mono text-[11px] text-paper/30">// no asterisks. no "coming soon". this is what boots with your container.</p>
        </Reveal>
      </div>
    </section>
  )
}
