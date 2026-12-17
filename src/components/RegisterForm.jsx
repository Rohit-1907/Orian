import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Loader2 } from 'lucide-react'
import FormField from './FormField.jsx'
import { signIn } from '../studio/storage.js'
import { useTheme } from '../theme/ThemeContext.jsx'
import { useGlassBreak } from './glassBreak/GlassBreakContext.jsx'

export default function RegisterForm({ onSyncChange }) {
  const { isLight } = useTheme()
  const { triggerGlassBreak } = useGlassBreak()
  const submitBtnRef = useRef(null)
  const clickOriginRef = useRef(null)

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }))
  const errors = {
    name: form.name.length >= 2 ? '' : 'Tell us your name',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? '' : 'That email does not look right',
    password: form.password.length >= 8 ? '' : 'At least 8 characters',
    confirm: form.confirm && form.confirm === form.password ? '' : 'Passwords do not match',
  }
  const errorFor = (key) => (submitted || form[key] ? errors[key] : '')
  const validCount = Object.values(errors).filter((e) => !e).length
  const allValid = validCount === 4

  useEffect(() => {
    onSyncChange?.({ progress: validCount / 4, submitting: loading })
  }, [validCount, loading, onSyncChange])

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!allValid || loading) return
    setLoading(true)
    signIn()
    const origin = clickOriginRef.current || {}
    clickOriginRef.current = null
    triggerGlassBreak({
      x: origin.x,
      y: origin.y,
      target: submitBtnRef.current,
      to: '/studio',
    })
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField
            id="name"
            label="Name"
            placeholder="Your name"
            value={form.name}
            onChange={set('name')}
            error={errorFor('name')}
          />
          <FormField
            id="email"
            label="Email"
            type="email"
            placeholder="you@orian.studio"
            value={form.email}
            onChange={set('email')}
            error={errorFor('email')}
          />
        </div>
        <FormField
          id="password"
          label="Password"
          value={form.password}
          onChange={set('password')}
          error={errorFor('password')}
          showToggle
        />
        <FormField
          id="confirm"
          label="Confirm password"
          value={form.confirm}
          onChange={set('confirm')}
          error={errorFor('confirm')}
          showToggle
        />
        <button
          ref={submitBtnRef}
          type="submit"
          disabled={loading}
          onClick={(e) => {
            clickOriginRef.current = { x: e.clientX, y: e.clientY }
          }}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#1594ff] py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(21,148,255,.35)] transition hover:bg-[#5ab8ff] disabled:opacity-60"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          {loading ? 'Setting things up…' : 'Launch my machine'}
          {!loading && <ArrowUpRight size={15} />}
        </button>
      </form>
      <p className={`mt-5 text-center text-xs sm:text-sm ${isLight ? 'text-[#0b1220]/65' : 'text-white/65'}`}>
        Already have an account?{' '}
        <Link
          to="/login"
          className={`font-medium underline underline-offset-4 transition-colors ${
            isLight
              ? 'text-[#0876e8] decoration-[#0876e8]/40 hover:text-[#0b1220] hover:decoration-[#0b1220]'
              : 'text-[#62c7ff] decoration-[#62c7ff]/40 hover:text-white hover:decoration-white'
          }`}
        >
          Log in
        </Link>
      </p>
    </>
  )
}
