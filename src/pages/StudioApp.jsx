import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Power, RotateCcw, ArrowLeft } from 'lucide-react'
import ArcOS from '../components/ArcOS.jsx'
import ArcBoot from '../components/ArcBoot.jsx'
import { signOut, getUser } from '../studio/storage.js'

const wallpapers = ['linear-gradient(135deg,#0b0b0c 0%,#1a1016 50%,#0d0b12 100%)', 'linear-gradient(135deg,#1a2214 0%,#0b0f08 50%,#060a04 100%)', 'linear-gradient(135deg,#141a24 0%,#0b0e18 50%,#06080f 100%)']

/* ─── Sleep screen ─── */
function SleepScreen({ onWake }) {
  const [hint, setHint] = useState(false)
  useEffect(() => {
    const wake = () => onWake()
    const t = setTimeout(() => setHint(true), 2500)
    window.addEventListener('keydown', wake)
    return () => { window.removeEventListener('keydown', wake); clearTimeout(t) }
  }, [onWake])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
      onClick={onWake} className="absolute inset-0 z-[1900] flex cursor-pointer flex-col bg-black">
      <div className="flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <span className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">
          <span className="h-1.5 w-1.5 rotate-45 bg-white/70" />
          Orian Studio
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/30">sleeping</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 text-white/60">
          <Moon size={24} />
        </span>
        <div className="relative mt-8 h-px w-56 bg-white/15 sm:w-80">
          <motion.span animate={{ left: ['0%', '100%'] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ember" />
        </div>
        <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.42em] text-white/55">Sleeping</p>
        <AnimatePresence>
          {hint && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 font-mono text-[10px] tracking-wide text-white/30">
              click anywhere or press any key to wake
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-end justify-between px-5 pb-5 font-mono text-[9px] uppercase tracking-[0.28em] text-white/25 sm:px-8 sm:pb-7">
        <span>state: s3 · ram retained</span>
        <span className="hidden sm:inline">arcos v0.9.1 · x86_64</span>
      </div>
    </motion.div>
  )
}

/* ─── Shut down: firmware-style power-down → CRT collapse → halted ─── */
const DOWN_LOGS = [
  { at: 8, stamp: '0.1s', text: 'stopping arcos compositor' },
  { at: 26, stamp: '0.4s', text: 'flushing buffers → /dev/sda1' },
  { at: 44, stamp: '0.8s', text: 'closing sessions (0 open)' },
  { at: 62, stamp: '1.1s', text: 'container orian-dev-4f2a paused' },
  { at: 80, stamp: '1.5s', text: 'bridge → websocket closed' },
  { at: 94, stamp: '1.8s', text: 'unmounting persistent volume' },
]
const DOWN_DURATION = 2200

function ShutdownScreen({ onPowerOn, onExit }) {
  const [pct, setPct] = useState(0)
  const [collapse, setCollapse] = useState(false)
  const [halted, setHalted] = useState(false)

  useEffect(() => {
    const start = performance.now()
    let raf
    let t1
    let t2
    const tick = (now) => {
      const p = Math.min(100, ((now - start) / DOWN_DURATION) * 100)
      setPct(p)
      if (p < 100) { raf = requestAnimationFrame(tick); return }
      t1 = setTimeout(() => setCollapse(true), 250)
      t2 = setTimeout(() => setHalted(true), 850)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const visible = DOWN_LOGS.filter((l) => pct >= l.at)
  const activeIdx = visible.length - 1

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
      className="absolute inset-0 z-[1900] bg-black">

      {/* power-down phase (collapses to a CRT line) */}
      {!halted && (
        <motion.div
          animate={collapse ? { scaleY: 0.004, opacity: 0.9 } : { scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.7, 0, 0.3, 1] }}
          className="grid-bg-dark absolute inset-0 flex origin-center flex-col"
        >
          {/* HUD — top */}
          <div className="flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
            <span className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">
              <span className="h-1.5 w-1.5 rotate-45 bg-white/70" />
              Orian Studio
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/30">shutting down</span>
          </div>

          {/* Center */}
          <div className="flex flex-1 flex-col items-center justify-center px-5">
            <svg viewBox="0 0 88 88" className="h-20 w-20 sm:h-24 sm:w-24" aria-hidden>
              <circle cx="44" cy="44" r="40" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
              <circle cx="44" cy="44" r="40" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5"
                strokeLinecap="round" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40 * (1 - pct / 100)}
                transform="rotate(-90 44 44)" />
              <path d="M44 28v16" stroke="rgba(255,255,255,0.85)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M54 33a12 12 0 1 1-20 0" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.42em] text-white/55">Powering down</p>

            <div className="relative mt-8 h-px w-56 bg-white/15 sm:w-80">
              <span className="absolute left-0 top-0 h-px bg-white transition-[width] duration-100 ease-linear" style={{ width: `${pct}%` }} />
              <span className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ember transition-[left] duration-100 ease-linear" style={{ left: `${pct}%` }} />
            </div>
            <div className="mt-3 flex w-56 items-center justify-between font-mono text-[10px] tabular-nums sm:w-80">
              <span className="text-white/40">stopping services</span>
              <span className="text-white/70">{String(Math.round(pct)).padStart(3, '0')}%</span>
            </div>
          </div>

          {/* HUD — bottom logs */}
          <div className="min-h-[5.5rem] px-5 pb-5 font-mono text-[10px] leading-[1.7] sm:px-8 sm:pb-7 sm:text-[11px]">
            {DOWN_LOGS.map((l, i) => {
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
        </motion.div>
      )}

      {/* CRT collapse flash line */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={collapse ? { opacity: [0, 1, 0] } : { opacity: 0 }}
        transition={{ duration: 0.6, times: [0, 0.35, 1] }}
        aria-hidden className="pointer-events-none absolute left-0 right-0 top-1/2 h-[2px] bg-white"
      />

      {/* Halted state */}
      {halted && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}
          className="grid-bg-dark absolute inset-0 flex flex-col">
          <div className="flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
            <span className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">
              <span className="h-1.5 w-1.5 rotate-45 bg-white/70" />
              Orian Studio
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/30">powered off</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-5">
            <h1 aria-hidden className="font-display text-[16vw] font-bold leading-none tracking-[-0.04em] text-white/10 sm:text-[7rem] lg:text-[8.5rem]"
              style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.22)', WebkitTextFillColor: 'transparent' }}>
              ORIAN
            </h1>

            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} onClick={onPowerOn} aria-label="Power on"
              className="group -mt-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 text-white/70 transition-colors hover:border-ember hover:text-ember sm:h-20 sm:w-20">
              <Power size={26} />
            </motion.button>

            <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.42em] text-white/55">System halted</p>
            <p className="mt-2 font-mono text-[10px] text-white/30">container orian-dev-4f2a · stopped · persistent volume intact</p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button onClick={onPowerOn} className="flex items-center gap-2 rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-white">
                <RotateCcw size={15} />Power on
              </button>
              <button onClick={onExit} className="flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm text-paper/70 transition-colors hover:border-white/60 hover:text-paper">
                <ArrowLeft size={15} />Back to Orian Studio
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between px-5 pb-5 font-mono text-[9px] uppercase tracking-[0.28em] text-white/25 sm:px-8 sm:pb-7">
            <span>press power to boot</span>
            <span className="hidden sm:inline">arcos v0.9.1 · x86_64</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

/* ─── StudioApp: boot → desktop → sleep / restart / shutdown ─── */
const enterFullscreen = () => {
  try {
    const el = document.documentElement
    if (!document.fullscreenElement && typeof el.requestFullscreen === 'function') {
      const p = el.requestFullscreen()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    }
  } catch { /* autoplay/gesture policy — ignore */ }
}
const exitFullscreen = () => {
  try {
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      const p = document.exitFullscreen()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    }
  } catch { /* ignore */ }
}

export default function StudioApp() {
  const navigate = useNavigate()
  const user = getUser()
  const [wallpaperIdx, setWallpaperIdx] = useState(0)
  const [power, setPower] = useState('boot') // boot | on | sleep | off
  const [bootKey, setBootKey] = useState(0)

  const handleLogout = useCallback(() => { exitFullscreen(); signOut(); navigate('/') }, [navigate])

  const handlePower = useCallback((action) => {
    if (action === 'logout') { handleLogout(); return }
    if (action === 'sleep') { setPower('sleep'); return }
    if (action === 'shutdown') { exitFullscreen(); setPower('off'); return }
    if (action === 'restart') { setBootKey((k) => k + 1); setPower('boot'); return }
  }, [handleLogout])

  const powerOn = useCallback(() => { setBootKey((k) => k + 1); setPower('boot') }, [])
  const exitToSite = useCallback(() => { exitFullscreen(); navigate('/') }, [navigate])

  // Auto-fullscreen: browsers require a user gesture, so grab it on the first
  // click/keypress during boot; the boot screen's own click also triggers this.
  useEffect(() => {
    if (power !== 'boot') return
    const grab = () => enterFullscreen()
    window.addEventListener('pointerdown', grab, { once: true })
    window.addEventListener('keydown', grab, { once: true })
    return () => {
      window.removeEventListener('pointerdown', grab)
      window.removeEventListener('keydown', grab)
    }
  }, [power])

  return (
    <div className="relative h-screen w-screen overflow-hidden" style={{ background: wallpapers[wallpaperIdx] }}>
      {/* Desktop is always mounted underneath (except during shutdown) so restart boots fresh */}
      {power !== 'off' && (
        <div className="absolute inset-0">
          <ArcOS
            key={bootKey}
            user={user}
            onLogout={handleLogout}
            wallpapers={wallpapers}
            wallpaperIdx={wallpaperIdx}
            setWallpaperIdx={setWallpaperIdx}
            onPower={handlePower}
          />
        </div>
      )}

      <AnimatePresence>
        {power === 'boot' && (
          <ArcBoot key={`boot-${bootKey}`} onDone={() => { setPower('on'); enterFullscreen() }} />
        )}
        {power === 'sleep' && (
          <SleepScreen key="sleep" onWake={() => setPower('on')} />
        )}
        {power === 'off' && (
          <ShutdownScreen key="off" onPowerOn={powerOn} onExit={exitToSite} />
        )}
      </AnimatePresence>
    </div>
  )
}
