import { Link } from 'react-router-dom'
export default function Logo({ withTagline = false, className = '' }) {
  return (
    <Link to="/" className={`group inline-block leading-none ${className}`}>
      <span className="font-display text-lg font-bold tracking-[0.18em] transition-opacity group-hover:opacity-70 text-ink">
        ORIANS
      </span>
      {withTagline && (
        <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.32em] text-ink/50">
          Build without boundaries
        </span>
      )}
    </Link>
  )
}
