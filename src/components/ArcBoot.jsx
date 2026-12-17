import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const LOGS = [
  { at: 8, text: 'firmware check — checksums', stamp: '0.1s' },
  { at: 24, text: 'mounting /dev/sda1 → /home/user', stamp: '0.5s' },
  { at: 42, text: 'containerd · docker 27.3.1', stamp: '0.9s' },
  { at: 60, text: 'verifying 17 toolchains', stamp: '1.3s' },
  { at: 76, text: 'bridge → websocket → novnc', stamp: '1.7s' },
  { at: 90, text: 'starting arcos compositor', stamp: '2.1s' },
]

const WORD = 'ORIAN'
const DURATION = 3000

export default function ArcBoot({ onDone }) {
  const [pct, setPct] = useState(0)
  const done = useRef(false)

  const finish = () => {
    if (done.current) return
    done.current = true
    onDone()
  }

  useEffect(() => {
    const start = performance.now()
    let raf
    let timeout
    const tick = (now) => {
      const p = Math.min(100, ((now - start) / DURATION) * 100)
      setPct(p)
      if (p < 100) raf = requestAnimationFrame(tick)
      else timeout = setTimeout(finish, 500)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(timeout) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const key = () => finish()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visibleLogs = LOGS.filter((l) => pct >= l.at)
  const activeIdx = visibleLogs.length - 1

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      onClick={finish}
      className="grid-bg-dark absolute inset-0 z-[2000] flex cursor-pointer flex-col bg-black select-none"
    >
      {/* slow scan sweep */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 h-24" style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.05) 50%, transparent)', animation: 'bootScan 3.4s linear infinite' }} />

      {/* HUD — top */}
      <div className="flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <span className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">
          <span className="h-1.5 w-1.5 rotate-45 bg-white/70" />
          Orian Studio
        </span>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.28em] text-white/30 sm:inline">arcos v0.9.1 · x86_64</span>
      </div>

      {/* Center — fill-wipe wordmark */}
      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <div className="relative leading-none">
          <h1 aria-hidden className="font-display text-[17vw] font-bold tracking-[-0.04em] text-white/15 sm:text-[7.5rem] lg:text-[9rem]"
            style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.35)', WebkitTextFillColor: 'transparent' }}>
            {WORD}
          </h1>
          <h1 className="absolute inset-0 font-display text-[17vw] font-bold tracking-[-0.04em] text-white sm:text-[7.5rem] lg:text-[9rem]"
            style={{ WebkitMaskImage: `linear-gradient(to right, black ${pct}%, transparent ${pct}%)`, maskImage: `linear-gradient(to right, black ${pct}%, transparent ${pct}%)` }}>
            {WORD}
          </h1>
        </div>

        <div className="mt-4 flex items-center gap-4 sm:gap-6">
          <span className="h-px w-8 bg-white/20 sm:w-16" />
          <span className="pl-[0.4em] font-mono text-[10px] lowercase tracking-[0.4em] text-white/50 sm:text-xs">studio</span>
          <span className="h-px w-8 bg-white/20 sm:w-16" />
        </div>

        {/* hairline rail with ember head */}
        <div className="relative mt-10 h-px w-56 bg-white/15 sm:w-80">
          <span className="absolute left-0 top-0 h-px bg-white transition-[width] duration-100 ease-linear" style={{ width: `${pct}%` }} />
          <span className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ember transition-[left] duration-100 ease-linear" style={{ left: `${pct}%` }} />
        </div>
        <div className="mt-3 flex w-56 items-center justify-between font-mono text-[10px] tabular-nums sm:w-80">
          <span className="text-white/40">booting arcos</span>
          <span className="text-white/70">{String(Math.round(pct)).padStart(3, '0')}%</span>
        </div>
      </div>

      {/* HUD — bottom */}
      <div className="flex items-end justify-between gap-6 px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="min-h-[5.5rem] font-mono text-[10px] leading-[1.7] sm:text-[11px]">
          {LOGS.map((l, i) => {
            const shown = pct >= l.at
            const active = i === activeIdx && pct < 100
            return (
              <p key={l.text} className={`transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'} ${active ? 'text-white/75' : 'text-white/30'}`}>
                <span className="text-white/25">[{l.stamp}]</span>{' '}
                <span className={active ? 'text-ember' : 'text-white/40'}>$</span> {l.text}{' '}
                <span className={active ? 'text-white/50' : 'text-white/45'}>{shown ? 'ok' : ''}</span>
              </p>
            )
          })}
        </div>
        <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.3em] text-white/25 sm:inline">click anywhere to skip</span>
      </div>
    </motion.div>
  )
}
