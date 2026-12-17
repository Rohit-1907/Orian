import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react'
import ScanlineWaveBg from './ScanlineWaveBg.jsx'
import AuthPortalCircle from './AuthPortalCircle.jsx'
import { useTheme } from '../theme/ThemeContext.jsx'

function AuthStarfield({ isLight = false }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 55 }, (_, i) => ({
        left: (i * 53) % 100,
        top: (i * 67) % 100,
        size: i % 8 === 0 ? 2 : 1,
        delay: (i % 10) * 0.22,
      })),
    [],
  )
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-45">
      {stars.map((s, i) => (
        <span
          key={i}
          className={`animate-pulse absolute rounded-full ${isLight ? 'bg-[#0c56b8]/40' : 'bg-white/60'}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            opacity: i % 4 === 0 ? 0.65 : 0.25,
          }}
        />
      ))}
    </div>
  )
}

export default function AuthShell({
  mode = 'login',
  eyebrow,
  title,
  accentTitle,
  subtitle,
  statusLabel = 'WORKSPACE PROVISIONING',
  progress = 0,
  submitting = false,
  children,
}) {
  const { isLight } = useTheme()
  const readinessPct = Math.round(progress * 100)

  return (
    <div
      className={`relative isolate flex min-h-screen overflow-hidden px-5 py-5 transition-colors duration-300 sm:px-8 sm:py-6 ${
        isLight ? 'bg-[#f4f7fc] text-[#0b1220]' : 'bg-black text-white'
      }`}
    >
      {/* Horizontal telemetry scan-dash background matching Landing */}
      <ScanlineWaveBg subtle />
      <AuthStarfield isLight={isLight} />

      {/* Electric-blue ambient system glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-[10%] top-12 z-0 h-96 w-96 rounded-full blur-[130px] ${
          isLight ? 'bg-[#1594ff]/14' : 'bg-[#086eff]/18'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-24 left-[-6rem] z-0 h-72 w-72 rounded-full blur-[110px] ${
          isLight ? 'bg-[#3aa5ff]/12' : 'bg-[#1594ff]/12'
        }`}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col justify-between gap-5">
        {/* Header matching Landing Nav */}
        <header className="flex items-center justify-between">
          <Link to="/" className={`flex items-center gap-2.5 ${isLight ? 'text-[#0b1220]' : 'text-white'}`}>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                isLight ? 'border-black/25 bg-white/75' : 'border-white/40'
              }`}
            >
              <span className="h-2.5 w-2.5 rotate-45 bg-[#198fff] shadow-[0_0_16px_#198fff]" />
            </span>
            <span className="font-display text-sm font-semibold tracking-[.22em]">
              ORIAN <span className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'}>/ STUDIO</span>
            </span>
          </Link>

          <Link
            to="/"
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
              isLight
                ? 'border-black/15 bg-white/80 text-[#0b1220]/80 hover:border-[#0876e8]/55 hover:text-[#0b1220]'
                : 'border-white/20 bg-white/[.04] text-white/80 hover:border-[#3aa5ff]/60 hover:bg-white/[.08] hover:text-white'
            }`}
          >
            <ArrowLeft size={14} /> Back home
          </Link>
        </header>

        {/* Split-screen obsidian / frosted glass stage */}
        <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center py-2">
          <div
            className={`grid w-full overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors duration-300 lg:grid-cols-[0.96fr_1.04fr] ${
              isLight
                ? 'divide-y divide-black/10 border-black/10 bg-white/85 shadow-[0_24px_80px_-20px_rgba(12,35,75,0.14)] lg:divide-x lg:divide-y-0'
                : 'divide-y divide-white/10 border-white/15 bg-[#040812]/80 shadow-[0_0_80px_rgba(8,68,210,0.14)] lg:divide-x lg:divide-y-0'
            }`}
          >
            {/* Left column: Mode toggle, headline & form */}
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="mb-3 inline-flex w-fit items-center gap-2 font-mono text-[10px] uppercase tracking-[.22em]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#43bcff] shadow-[0_0_10px_#43bcff]" />
                <span className={isLight ? 'text-[#0876e8]' : 'text-[#70c8ff]'}>
                  ORIAN STUDIO / {eyebrow}
                </span>
              </div>

              <h1 className="font-mono text-3xl font-light leading-[.96] tracking-[-.06em] sm:text-4xl">
                {title}{' '}
                {accentTitle && (
                  <span
                    className={`bg-clip-text text-transparent ${
                      isLight
                        ? 'bg-gradient-to-r from-[#0b1220] via-[#0876e8] to-[#2563eb]'
                        : 'bg-gradient-to-r from-white via-[#55c4ff] to-[#245dff]'
                    }`}
                  >
                    {accentTitle}
                  </span>
                )}
              </h1>

              <p className={`mt-2 text-xs leading-relaxed sm:text-sm ${isLight ? 'text-[#0b1220]/65' : 'text-white/60'}`}>
                {subtitle}
              </p>

              {/* Auth route pill switcher matching Jobpilot segmented top tabs */}
              <div
                className={`mt-5 grid grid-cols-2 gap-1 rounded-xl border p-1 ${
                  isLight ? 'border-black/10 bg-black/[0.03]' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                {[
                  { id: 'login', to: '/login', label: 'Sign in', icon: LogIn },
                  { id: 'signup', to: '/signup', label: 'Create account', icon: UserPlus },
                ].map(({ id, to, label, icon: Icon }) => {
                  const active = mode === id
                  return (
                    <Link
                      key={id}
                      to={to}
                      className={`relative flex items-center justify-center gap-2 rounded-lg py-2 font-mono text-[11px] font-medium transition-colors ${
                        active
                          ? 'text-white'
                          : isLight
                            ? 'text-[#0b1220]/55 hover:text-[#0b1220]'
                            : 'text-white/50 hover:text-white/85'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-route-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#1594ff] shadow-[0_0_20px_rgba(21,148,255,0.45)]"
                        />
                      )}
                      <Icon size={13} className="relative z-10" />
                      <span className="relative z-10">{label}</span>
                    </Link>
                  )
                })}
              </div>

              <div className="mt-5">{children}</div>
            </div>

            {/* Right column: Pure centered orbital portal stage */}
            <div
              className={`relative flex flex-col items-center justify-between overflow-hidden p-6 sm:p-8 lg:p-9 ${
                isLight ? 'bg-[#edf3fc]/55' : 'bg-black/35'
              }`}
            >
              {/* Soft inner ambient backdrop tying circle seamlessly into the right pane */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isLight
                    ? 'radial-gradient(circle at 50% 50%, rgba(21, 148, 255, 0.08), transparent 72%)'
                    : 'radial-gradient(circle at 50% 50%, rgba(21, 148, 255, 0.14), transparent 72%)',
                }}
              />

              {/* Top telemetry sync bar */}
              <div className="relative z-10 flex w-full items-center justify-between">
                <span className={`font-mono text-[9px] uppercase tracking-[.22em] ${isLight ? 'text-[#0b1220]/50' : 'text-white/45'}`}>
                  {statusLabel}
                </span>
                <span
                  className={`flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[.16em] ${
                    submitting
                      ? isLight
                        ? 'text-[#0876e8]'
                        : 'text-[#62c7ff]'
                      : isLight
                        ? 'text-[#059669]'
                        : 'text-[#43dc9b]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 animate-pulse rounded-full ${
                      submitting
                        ? 'bg-[#3aa5ff]'
                        : isLight
                          ? 'bg-[#059669]'
                          : 'bg-[#43dc9b]'
                    }`}
                  />
                  {submitting ? 'SYNCING' : `SYNC ${readinessPct}%`}
                </span>
              </div>

              {/* Centered large animated orbital eclipse ring */}
              <div className="relative z-10 flex w-full flex-1 items-center justify-center py-4">
                <AuthPortalCircle progress={progress} submitting={submitting} />
              </div>

              {/* Minimal subtle protocol signature matching pane height cleanly */}
              <div className="relative z-10 flex w-full items-center justify-between font-mono text-[9px] uppercase tracking-[.2em]">
                <span className={isLight ? 'text-[#0b1220]/40' : 'text-white/35'}>
                  {mode === 'signup' ? 'NODE 01 · 60FPS STREAM' : 'ARCOS · PERSISTENT LINK'}
                </span>
                <span className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]/80'}>
                  ORIAN PORTAL
                </span>
              </div>
            </div>
          </div>
        </main>

        <footer
          className={`flex flex-col items-center justify-between gap-2 border-t pt-4 font-mono text-[10px] uppercase tracking-[.18em] sm:flex-row ${
            isLight ? 'border-black/10 text-[#0b1220]/50' : 'border-white/10 text-white/45'
          }`}
        >
          <span className={isLight ? 'text-[#0b1220]/75' : 'text-white/65'}>ORIAN / STUDIO</span>
          <span>frontend prototype · no real accounts are created</span>
        </footer>
      </div>
    </div>
  )
}
