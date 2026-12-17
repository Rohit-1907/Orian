import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, ArrowRight, ArrowUpRight } from 'lucide-react'
import AuthShell from '../components/AuthShell.jsx'
import FormField from '../components/FormField.jsx'
import { signIn } from '../studio/storage.js'
import { useTheme } from '../theme/ThemeContext.jsx'
import { useGlassBreak } from '../components/glassBreak/GlassBreakContext.jsx'

export default function Login() {
  const { isLight } = useTheme()
  const { triggerGlassBreak } = useGlassBreak()
  const loginBtnRef = useRef(null)
  const clickOriginRef = useRef(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const passValid = password.length >= 8
  const allValid = emailValid && passValid
  const progress = ((emailValid ? 1 : 0) + (passValid ? 1 : 0)) / 2

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!allValid || loading || demoLoading) return
    setLoading(true)
    signIn()
    const origin = clickOriginRef.current || {}
    clickOriginRef.current = null
    triggerGlassBreak({
      x: origin.x,
      y: origin.y,
      target: loginBtnRef.current,
      to: '/studio',
    })
  }

  const handleDemo = (e) => {
    if (loading || demoLoading) return
    setDemoLoading(true)
    signIn()
    triggerGlassBreak({
      x: e.clientX,
      y: e.clientY,
      target: e.currentTarget,
      to: '/studio',
    })
  }

  return (
    <AuthShell
      mode="login"
      eyebrow="LOG IN"
      title="Welcome"
      accentTitle="back."
      subtitle="Your machine is still running. Jump back in."
      statusLabel="SESSION RESUME"
      progress={progress}
      submitting={loading || demoLoading}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <FormField
          id="email"
          label="Email"
          type="email"
          placeholder="you@orian.studio"
          value={email}
          onChange={setEmail}
          error={submitted && !emailValid ? 'Enter a valid email' : ''}
        />
        <FormField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          error={submitted && !passValid ? 'Min 8 characters' : ''}
          showToggle
        />
        <button
          ref={loginBtnRef}
          type="submit"
          disabled={loading}
          onClick={(e) => {
            clickOriginRef.current = { x: e.clientX, y: e.clientY }
          }}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#1594ff] py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(21,148,255,.35)] transition hover:bg-[#5ab8ff] disabled:opacity-60"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          {loading ? 'Resuming…' : 'Log in'}
          {!loading && <ArrowUpRight size={15} />}
        </button>
      </form>

      <div className="my-4 flex items-center gap-4">
        <span className={`h-px flex-1 ${isLight ? 'bg-black/10' : 'bg-white/15'}`} />
        <span className={`font-mono text-[10px] uppercase tracking-widest ${isLight ? 'text-[#0b1220]/45' : 'text-white/45'}`}>or</span>
        <span className={`h-px flex-1 ${isLight ? 'bg-black/10' : 'bg-white/15'}`} />
      </div>

      <button
        type="button"
        onClick={handleDemo}
        disabled={demoLoading}
        className={`flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-medium transition-colors disabled:opacity-60 ${
          isLight
            ? 'border-[#0876e8]/35 bg-[#1594ff]/10 text-[#0b1220] hover:border-[#0876e8]/65 hover:bg-[#1594ff]/15'
            : 'border-[#3aa5ff]/45 bg-[#1594ff]/10 text-white hover:border-[#62c7ff]/70 hover:bg-[#1594ff]/20'
        }`}
      >
        {demoLoading ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} className={isLight ? 'text-[#0876e8]' : 'text-[#62c7ff]'} />}
        {demoLoading ? 'Booting…' : 'Jump into demo'}
      </button>

      <p className={`mt-5 text-center text-xs sm:text-sm ${isLight ? 'text-[#0b1220]/65' : 'text-white/65'}`}>
        No account yet?{' '}
        <Link
          to="/signup"
          className={`font-medium underline underline-offset-4 transition-colors ${
            isLight
              ? 'text-[#0876e8] decoration-[#0876e8]/40 hover:text-[#0b1220] hover:decoration-[#0b1220]'
              : 'text-[#62c7ff] decoration-[#62c7ff]/40 hover:text-white hover:decoration-white'
          }`}
        >
          Create one
        </Link>
      </p>
    </AuthShell>
  )
}
