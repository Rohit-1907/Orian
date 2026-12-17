import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Menu, X, Sparkles } from 'lucide-react'

const leftLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Toolchains', href: '#toolchains' },
]
const rightLinks = [
  { label: 'ArcOS', href: '#arcos' },
  { label: 'Why Studio', href: '#why' },
]

function currentNavMode() {
  if (typeof document === 'undefined' || !document.elementsFromPoint) return 'dark'
  const els = document.elementsFromPoint(window.innerWidth / 2, 44)
  for (const el of els) {
    const host = el.closest?.('[data-nav]')
    if (host) return host.getAttribute('data-nav') || 'dark'
  }
  return 'dark'
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('dark')

  useEffect(() => {
    const update = () => setMode(currentNavMode())
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const dark = mode === 'dark'
  const navCls = dark
    ? 'border-white/10 bg-ink/[0.78] shadow-[0_18px_55px_rgba(11,11,12,0.28)]'
    : 'border-ink/10 bg-white/[0.76] shadow-[0_18px_55px_rgba(11,11,12,0.10)]'
  const linkCls = dark ? 'text-paper/60 hover:text-paper' : 'text-ink/55 hover:text-ink'
  const brandCls = dark ? 'text-paper' : 'text-ink'
  const ctaCls = dark ? 'bg-paper text-ink hover:bg-cream' : 'bg-ink text-paper hover:bg-coal'
  const burgerCls = dark ? 'text-paper/80 hover:bg-white/10' : 'text-ink/80 hover:bg-ink/10'

  return (
    <>
      <motion.header initial={{ y: -64, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }} className="fixed inset-x-0 top-4 z-50 px-4 sm:top-5">
        <nav className={`mx-auto grid h-14 max-w-5xl grid-cols-[1fr_auto_1fr] items-center rounded-full border px-2 pl-6 backdrop-blur-2xl transition-all duration-300 sm:pl-7 ${navCls}`}>
          <div className="flex items-center gap-6 justify-self-start">
            {leftLinks.map((l) => <a key={l.label} href={l.href} className={`hidden text-[13px] font-medium transition-colors lg:block ${linkCls}`}>{l.label}</a>)}
          </div>
          <Link to="/" className="block px-3 text-center leading-none">
            <span className={`flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-75 ${brandCls}`}>
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-ember/15"><Sparkles size={11} className="text-ember" /></span>
              <span className="font-display text-sm font-bold uppercase tracking-[0.3em]">ORIAN</span>
              <span className="pl-[0.35em] font-display text-[10px] lowercase tracking-[0.38em] text-ember">studio</span>
            </span>
          </Link>
          <div className="flex items-center gap-5 justify-self-end">
            {rightLinks.map((l) => <a key={l.label} href={l.href} className={`hidden text-[13px] font-medium transition-colors lg:block ${linkCls}`}>{l.label}</a>)}
            <Link to="/login" className={`hidden py-2 text-[13px] font-medium transition-colors sm:block ${linkCls}`}>Log in</Link>
            <Link to="/signup" className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors sm:inline-flex ${ctaCls}`}>Get started<ArrowUpRight size={14} /></Link>
            <button className={`-mr-1 rounded-full p-2 transition-colors sm:hidden ${burgerCls}`} onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={19} /></button>
          </div>
        </nav>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ink md:hidden">
            <div className="flex h-16 items-center justify-between border-b border-linedark px-6">
              <span className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.3em] text-paper"><Sparkles size={13} className="text-ember" />ORIAN <span className="text-[9px] font-medium lowercase tracking-[0.3em] text-ember">studio</span></span>
              <button className="rounded-full p-2 text-paper/80 hover:bg-white/10" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
            </div>
            <div className="flex flex-col px-6 pt-10">
              {[...leftLinks, ...rightLinks].map((l, i) => <motion.a key={l.label} href={l.href} onClick={() => setOpen(false)} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }} className="flex items-baseline justify-between border-b border-linedark py-5 font-display text-2xl font-semibold tracking-tight text-paper">{l.label}<ArrowUpRight size={18} className="text-paper/40" /></motion.a>)}
              <div className="mt-10 flex flex-col gap-3">
                <Link to="/signup" onClick={() => setOpen(false)} className="rounded-full bg-paper py-3.5 text-center text-sm font-semibold text-ink">Get started</Link>
                <Link to="/login" onClick={() => setOpen(false)} className="py-3 text-center text-sm text-paper/55">Log in</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
