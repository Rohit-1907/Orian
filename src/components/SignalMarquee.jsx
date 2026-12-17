import { Cpu, Database, Monitor, ShieldCheck, Sparkles, Terminal } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext.jsx'

const SIGNALS = [
  {
    id: 'cluster',
    icon: null,
    isPulse: true,
    title: 'Cluster',
    tag: '99.98%',
  },
  {
    id: 'compute',
    icon: Cpu,
    title: 'Compute',
    tag: '12 cores',
  },
  {
    id: 'volume',
    icon: Database,
    title: 'NVMe',
    tag: '200 gb',
  },
  {
    id: 'protocol',
    icon: Sparkles,
    title: 'Orian',
    tag: 'v0.9.1',
  },
  {
    id: 'arcos',
    icon: Monitor,
    title: 'ArcOS',
    tag: '60fps',
  },
  {
    id: 'shell',
    icon: Terminal,
    title: 'Linux',
    tag: 'x86_64',
  },
  {
    id: 'isolation',
    icon: ShieldCheck,
    title: 'Sandbox',
    tag: 'isolated',
  },
]

function SignalItem({ item, isLight, hidden = false }) {
  const Icon = item.icon

  return (
    <div
      aria-hidden={hidden}
      className="group flex shrink-0 items-center gap-3 transition-opacity duration-300"
    >
      {item.isPulse ? (
        <span className="relative flex h-5 w-5 items-center justify-center">
          <span
            className={`absolute h-3.5 w-3.5 animate-ping rounded-full opacity-35 ${
              isLight ? 'bg-[#059669]' : 'bg-[#43dc9b]'
            }`}
          />
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isLight
                ? 'bg-[#059669] shadow-[0_0_10px_#10b981]'
                : 'bg-[#43dc9b] shadow-[0_0_12px_#43dc9b]'
            }`}
          />
        </span>
      ) : (
        <Icon
          size={20}
          strokeWidth={1.75}
          className={`shrink-0 transition-colors duration-300 ${
            isLight
              ? 'text-[#0b1220]/75 group-hover:text-[#0876e8]'
              : 'text-white/80 group-hover:text-[#62c7ff]'
          }`}
        />
      )}

      <span
        className={`font-display text-lg font-semibold tracking-tight transition-colors duration-300 sm:text-[1.22rem] ${
          isLight
            ? 'text-[#0b1220]/80 group-hover:text-[#0b1220]'
            : 'text-white/85 group-hover:text-white'
        }`}
      >
        {item.title}
      </span>

      <span
        className={`font-mono text-[11px] uppercase tracking-[.16em] transition-colors duration-300 ${
          isLight
            ? 'text-[#0b1220]/40 group-hover:text-[#0876e8]'
            : 'text-white/35 group-hover:text-[#62c7ff]'
        }`}
      >
        {item.tag}
      </span>
    </div>
  )
}

export default function SignalMarquee() {
  const { isLight } = useTheme()

  return (
    <section
      aria-label="Orian Studio system signals"
      className="relative overflow-hidden bg-transparent py-12 sm:py-16"
    >
      <div
        className="signal-marquee-group mx-auto w-full max-w-[1600px] overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, #000 13%, #000 87%, transparent 100%)',
          maskImage:
            'linear-gradient(90deg, transparent 0%, #000 13%, #000 87%, transparent 100%)',
        }}
      >
        <div className="signal-marquee-track flex w-max items-center gap-16 sm:gap-24 lg:gap-28">
          {SIGNALS.map((item) => (
            <SignalItem key={item.id} item={item} isLight={isLight} />
          ))}
          {SIGNALS.map((item) => (
            <SignalItem key={`${item.id}-dup`} item={item} isLight={isLight} hidden />
          ))}
        </div>
      </div>
    </section>
  )
}
