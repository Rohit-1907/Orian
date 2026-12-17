import { Code2, Cpu, Database, HardDrive, Layers3, Monitor, Terminal, Zap } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext.jsx'

const ARCOS_CARDS = [
  {
    id: 'desktop',
    badge: 'DESKTOP',
    cornerIcon: Monitor,
    quote: '“A full workspace, streamed to your tab. Windowed apps, dock, and low-latency display bridge active on boot.”',
    trace: '$ orian session --watch  ·  [ok] 60fps stream locked',
    emblemIcon: Monitor,
    title: 'ORIAN-DEV-4F2A',
    meta: 'stream / 60fps · 38ms',
  },
  {
    id: 'terminal',
    badge: 'TERMINAL',
    cornerIcon: Terminal,
    quote: '“A real Linux shell with full rootfs, zsh, tmux, and pre-warmed toolchains ready without waiting on container cold starts.”',
    trace: '$ zsh --login  ·  [ok] container resumed in 0.4s',
    emblemIcon: Terminal,
    title: 'ARCOS SHELL',
    meta: '12 cores / ubuntu-24.04',
  },
  {
    id: 'editor',
    badge: 'EDITOR',
    cornerIcon: Code2,
    quote: '“Write, compile, and preview side by side without switching context. Language servers and ports stay synced across reconnects.”',
    trace: '$ lsp-bridge --sync  ·  [ok] workspace synced',
    emblemIcon: Code2,
    title: 'STUDIO BRIDGE',
    meta: 'persistent / hot-reloaded',
  },
  {
    id: 'volume',
    badge: 'VOLUME',
    cornerIcon: HardDrive,
    quote: '“Your dotfiles, packages, and scratch artifacts live on a persistent NVMe volume that picks up cleanly on any machine.”',
    trace: '$ mount /dev/nvme0n1  ·  [ok] 200 GB mounted',
    emblemIcon: Database,
    title: 'PERSISTENT NVME',
    meta: '200 gb / snapshot verified',
  },
  {
    id: 'compute',
    badge: 'STREAM',
    cornerIcon: Layers3,
    quote: '“Hardware-encoded desktop frames travel cleanly over encrypted channels so every keystroke and drag feels local.”',
    trace: '$ display-bridge --stat  ·  [ok] adaptive frame lock',
    emblemIcon: Cpu,
    title: 'VISUAL LAYER',
    meta: '@arcos-display / encrypted',
  },
]

function ArcOSCard({ card, isLight, hidden = false }) {
  const BadgeIcon = card.cornerIcon
  const EmblemIcon = card.emblemIcon

  return (
    <article
      aria-hidden={hidden}
      className={`group flex min-h-[296px] w-[295px] shrink-0 flex-col justify-between rounded-xl border p-6 transition-all duration-300 sm:min-h-[312px] sm:w-[372px] sm:p-7 ${
        isLight
          ? 'border-black/10 bg-white/85 text-[#0b1220] shadow-[0_14px_40px_-18px_rgba(12,35,75,0.14)] hover:border-[#0876e8]/45 hover:bg-white hover:shadow-[0_20px_50px_-18px_rgba(19,140,255,0.2)]'
          : 'border-white/15 bg-[#050912]/80 text-white backdrop-blur-sm hover:border-[#3aa5ff]/55 hover:bg-[#081020]/90 hover:shadow-[0_0_40px_rgba(21,148,255,0.14)]'
      }`}
    >
      <div>
        {/* Top row: mode pill + corner telemetry glyph */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[.18em] ${
              isLight
                ? 'border-[#0876e8]/25 bg-[#138cff]/10 text-[#0876e8]'
                : 'border-[#3aa5ff]/35 bg-[#138cff]/15 text-[#70c8ff]'
            }`}
          >
            <BadgeIcon size={12} />
            {card.badge}
          </span>

          <span
            className={`flex h-7 w-7 items-center justify-center rounded border transition-colors ${
              isLight
                ? 'border-black/10 bg-black/[0.025] text-[#0b1220]/40 group-hover:border-[#0876e8]/30 group-hover:text-[#0876e8]'
                : 'border-white/10 bg-white/[0.03] text-white/35 group-hover:border-[#3aa5ff]/40 group-hover:text-[#70c8ff]'
            }`}
          >
            <Zap size={12} />
          </span>
        </div>

        {/* Center editorial capability summary + live trace line */}
        <p
          className={`mt-7 font-mono text-[14px] leading-[1.68] tracking-[-0.015em] sm:text-[15px] ${
            isLight ? 'text-[#0b1220]/90' : 'text-white/90'
          }`}
        >
          {card.quote}
        </p>

        <p
          className={`mt-4 font-mono text-[10px] tracking-[.03em] ${
            isLight ? 'text-[#0876e8]/85' : 'text-[#62c7ff]/75'
          }`}
        >
          {card.trace}
        </p>
      </div>

      {/* Bottom divider + emblem lockup */}
      <div
        className={`mt-7 flex items-center gap-3.5 border-t pt-4 ${
          isLight ? 'border-black/10' : 'border-white/10'
        }`}
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            isLight
              ? 'border-[#0876e8]/25 bg-[#138cff]/10 text-[#0876e8]'
              : 'border-[#3aa5ff]/35 bg-[#0d1c36] text-[#62c7ff]'
          }`}
        >
          <EmblemIcon size={15} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`truncate font-mono text-[11px] font-semibold uppercase tracking-[.16em] ${
                isLight ? 'text-[#0b1220]' : 'text-white'
              }`}
            >
              {card.title}
            </span>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#43dc9b] shadow-[0_0_8px_#43dc9b]" />
          </div>
          <p
            className={`mt-0.5 truncate font-mono text-[11px] ${
              isLight ? 'text-[#0b1220]/50' : 'text-white/45'
            }`}
          >
            {card.meta}
          </p>
        </div>
      </div>
    </article>
  )
}

export default function ArcOSMarquee() {
  const { isLight } = useTheme()

  return (
    <div
      className="arcos-marquee-group relative mt-14 w-full overflow-hidden"
      style={{
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)',
        maskImage:
          'linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)',
      }}
    >
      <div className="arcos-marquee-track flex w-max gap-5 sm:gap-6">
        {ARCOS_CARDS.map((card) => (
          <ArcOSCard key={card.id} card={card} isLight={isLight} />
        ))}
        {ARCOS_CARDS.map((card) => (
          <ArcOSCard key={`${card.id}-dup`} card={card} isLight={isLight} hidden />
        ))}
      </div>
    </div>
  )
}
