import { useState } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext.jsx'

export default function FormField({ id, label, type = 'text', value, onChange, error, showToggle, placeholder }) {
  const { isLight } = useTheme()
  const [show, setShow] = useState(false)
  const inputType = showToggle ? (show ? 'text' : 'password') : type
  const resolvedPlaceholder = placeholder || (showToggle ? 'min. 8 characters' : '')

  return (
    <div>
      <label
        htmlFor={id}
        className={`mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[.18em] ${
          isLight ? 'text-[#0b1220]/75' : 'text-white/75'
        }`}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={resolvedPlaceholder}
          className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none transition ${
            isLight
              ? 'bg-white text-[#0b1220] placeholder:text-[#0b1220]/35'
              : 'bg-[#071022]/95 text-white placeholder:text-white/35'
          } ${
            error
              ? 'border-[#e5484d]/75 focus:border-[#e5484d] focus:ring-2 focus:ring-[#e5484d]/20'
              : value && !error
                ? 'border-[#10b981]/60 focus:border-[#10b981] focus:ring-2 focus:ring-[#10b981]/15'
                : isLight
                  ? 'border-black/15 hover:border-black/30 focus:border-[#0876e8] focus:ring-2 focus:ring-[#1594ff]/20'
                  : 'border-white/15 hover:border-white/30 focus:border-[#3aa5ff] focus:ring-2 focus:ring-[#1594ff]/20'
          }`}
        />
        {showToggle ? (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors ${
              isLight ? 'text-[#0b1220]/50 hover:text-[#0876e8]' : 'text-white/55 hover:text-[#62c7ff]'
            }`}
            aria-label={show ? 'Hide' : 'Show'}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : (
          value &&
          (error ? (
            <AlertCircle size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#e5484d]" />
          ) : (
            <CheckCircle2 size={16} className={`absolute right-3.5 top-1/2 -translate-y-1/2 ${isLight ? 'text-[#059669]' : 'text-[#43dc9b]'}`} />
          ))
        )}
      </div>
      {error && (
        <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${isLight ? 'text-[#d92d20]' : 'text-[#ff8585]'}`}>
          <AlertCircle size={12} />
          {error}
        </p>
      )}
    </div>
  )
}
