import { useTheme } from '../theme/ThemeContext.jsx'

const LETTERS = ['O', 'R', 'I', 'A', 'N']

function HorizontalOrianWordmark({ lit = false, isLight = false }) {
  return (
    <div className="relative z-20 mx-auto w-full max-w-[332px] px-4 sm:max-w-[720px] sm:px-8 lg:max-w-[960px] lg:px-10">
      <div
        aria-hidden="true"
        className={`mb-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[.32em] ${
          lit
            ? isLight
              ? 'text-[#0876e8]'
              : 'text-[#7fd4ff]/85'
            : isLight
              ? 'text-[#0b1220]/30'
              : 'text-white/[0.12]'
        }`}
      >
        <span>SYS // 01</span>
        <span
          className={`mx-4 h-px flex-1 ${
            lit
              ? 'bg-gradient-to-r from-transparent via-[#138cff]/70 to-transparent'
              : isLight
                ? 'bg-black/10'
                : 'bg-white/[0.06]'
          }`}
        />
        <span>ORIAN STUDIO</span>
      </div>

      {/* Horizontally elaborated ORIAN letters with balanced reduced spacing */}
      <div
        className="flex w-full items-center justify-between select-none"
        aria-label={lit ? undefined : 'ORIAN'}
      >
        {LETTERS.map((char, idx) => (
          <div key={char} className="relative flex flex-col items-center">
            <span
              className={`font-display text-[clamp(3.25rem,11vw,9.25rem)] font-bold leading-[0.84] tracking-[-0.03em] ${
                lit
                  ? isLight
                    ? 'bg-gradient-to-b from-[#0b1220] via-[#0868d8] to-[#3aa5ff] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(19,140,255,0.28)]'
                    : 'bg-gradient-to-b from-white via-[#dff4ff] to-[#4ab4ff] bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(58,165,255,0.62)]'
                  : 'orian-stealth-letter'
              }`}
            >
              {char}
            </span>
            <span
              aria-hidden="true"
              className={`mt-2.5 font-mono text-[9px] tracking-[.28em] ${
                lit
                  ? isLight
                    ? 'text-[#0876e8]'
                    : 'text-[#62c7ff]/90'
                  : isLight
                    ? 'text-[#0b1220]/25'
                    : 'text-white/[0.08]'
              }`}
            >
              0{idx + 1}
            </span>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className={`mt-4 h-px w-full ${
          lit
            ? 'bg-gradient-to-r from-transparent via-[#138cff]/75 to-transparent shadow-[0_0_18px_rgba(21,148,255,0.48)]'
            : isLight
              ? 'bg-black/10'
              : 'bg-white/[0.06]'
        }`}
      />
    </div>
  )
}

export default function HeroTorchStage({ stageRef }) {
  const { isLight } = useTheme()
  const maskGradient =
    'radial-gradient(circle var(--torch-r, 310px) at var(--tx, 50%) var(--ty, 50%), rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 24%, rgba(0,0,0,0.48) 54%, rgba(0,0,0,0.12) 74%, transparent 90%)'

  return (
    <div
      ref={stageRef}
      className="relative flex w-full flex-1 items-center justify-center py-6 sm:py-8"
    >
      {/* Subtle backdrop aura behind ORIAN so letters separate cleanly from the flowing dot wave */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 h-64 w-[min(90vw,860px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[60px] ${
          isLight ? 'bg-[#f4f7fc]/75' : 'bg-black/50'
        }`}
      />

      {/* Dim stealth layer visible outside the torch */}
      <div className="relative flex w-full items-center justify-center">
        <HorizontalOrianWordmark lit={false} isLight={isLight} />
      </div>

      {/* Illuminated layer masked to cursor torch beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{
          WebkitMaskImage: maskGradient,
          maskImage: maskGradient,
        }}
      >
        <HorizontalOrianWordmark lit={true} isLight={isLight} />
      </div>

      {/* Volumetric torch spotlight bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(circle 160px at var(--tx, 50%) var(--ty, 50%), rgba(19, 140, 255, 0.14), transparent 74%), radial-gradient(circle 390px at var(--tx, 50%) var(--ty, 50%), rgba(56, 189, 248, 0.12), rgba(19, 140, 255, 0.03) 54%, transparent 80%)'
            : 'radial-gradient(circle 155px at var(--tx, 50%) var(--ty, 50%), rgba(225, 246, 255, 0.12), transparent 74%), radial-gradient(circle 390px at var(--tx, 50%) var(--ty, 50%), rgba(42, 164, 255, 0.14), rgba(12, 72, 175, 0.04) 54%, transparent 80%)',
        }}
      />
    </div>
  )
}
