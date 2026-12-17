import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Monitor, Moon, Sun } from 'lucide-react'
import { GlassLink } from './glassBreak/GlassBreakContext.jsx'
import { useTheme } from '../theme/ThemeContext.jsx'

const MODES = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'system', label: 'System', icon: Monitor },
]

export default function OrianFooter() {
  const { mode, setMode, isLight } = useTheme()

  return (
    <footer
      className={`relative bg-transparent transition-colors duration-300 ${
        isLight ? 'text-[#0b1220]' : 'text-white'
      }`}
    >

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-14 sm:px-10 sm:py-16">
        <div className="max-w-md space-y-6">
          {/* Brand lockup */}
          <Link to="/" className={`inline-flex items-center gap-3 ${isLight ? 'text-[#0b1220]' : 'text-white'}`}>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                isLight ? 'border-black/20 bg-white/75' : 'border-white/35 bg-white/[0.03]'
              }`}
            >
              <span className="h-3 w-3 rotate-45 bg-[#198fff] shadow-[0_0_18px_#198fff]" />
            </span>
            <span className="font-display text-lg font-semibold tracking-[.22em]">
              ORIAN <span className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'}>/ STUDIO</span>
            </span>
          </Link>

          {/* Segmented theme switcher matching Dark | Light | System */}
          <div>
            <div
              role="group"
              aria-label="Color theme"
              className={`inline-flex items-center gap-1 rounded-lg border p-1 backdrop-blur-md transition-colors ${
                isLight
                  ? 'border-black/10 bg-white/80 shadow-sm'
                  : 'border-white/15 bg-black/45'
              }`}
            >
              {MODES.map(({ id, label, icon: Icon }) => {
                const active = mode === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(id)}
                    className={`relative flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-[10px] uppercase tracking-[.16em] transition-colors ${
                      active
                        ? 'text-white'
                        : isLight
                          ? 'text-[#0b1220]/55 hover:text-[#0b1220]'
                          : 'text-white/45 hover:text-white/80'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="footer-surface-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={`absolute inset-0 rounded-md bg-gradient-to-r from-[#138cff] via-[#269aff] to-[#4fb5ff] ${
                          isLight
                            ? 'shadow-[0_6px_18px_rgba(19,140,255,0.35)]'
                            : 'shadow-[0_0_24px_rgba(21,148,255,0.6)]'
                        }`}
                      />
                    )}
                    <Icon size={12} className="relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Meta info & navigation row */}
          <div className="pt-2">
            <div
              className={`flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[.18em] ${
                isLight ? 'text-[#0b1220]/45' : 'text-white/35'
              }`}
            >
              <span>© 2026 ORIAN / STUDIO</span>
              <span>Operational intelligence for builders</span>
            </div>
            <div
              className={`mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[.16em] ${
                isLight ? 'text-[#0b1220]/55' : 'text-white/45'
              }`}
            >
              <a href="#features" className={`transition ${isLight ? 'hover:text-[#0b1220]' : 'hover:text-white'}`}>
                Platform
              </a>
              <a href="#arcos" className={`transition ${isLight ? 'hover:text-[#0b1220]' : 'hover:text-white'}`}>
                ArcOS
              </a>
              <a href="#toolchains" className={`transition ${isLight ? 'hover:text-[#0b1220]' : 'hover:text-white'}`}>
                Toolchains
              </a>
              <a href="#why" className={`transition ${isLight ? 'hover:text-[#0b1220]' : 'hover:text-white'}`}>
                Why Orian
              </a>
              <GlassLink to="/login" className={`transition ${isLight ? 'hover:text-[#0876e8]' : 'hover:text-[#62c7ff]'}`}>
                Log in
              </GlassLink>
              <GlassLink
                to="/signup"
                className={`transition ${isLight ? 'text-[#0876e8] hover:text-[#0b1220]' : 'text-[#62c7ff] hover:text-white'}`}
              >
                Launch workspace
              </GlassLink>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
