import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

export default function Reveal({
  children,
  delay = 0,
  y = 22,
  scale = 1,
  blur = 5,
  duration = 0.65,
  once = true,
  className = '',
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y,
        scale,
        filter: blur > 0 ? `blur(${blur}px)` : 'none',
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
      }}
      viewport={{ once, amount: 0.12 }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function CountUp({ to, decimals = 0, prefix = '', suffix = '', duration = 1050 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const [val, setVal] = useState(0)

  useEffect(() => {
    if (!inView) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setVal(to)
      return
    }

    const start = performance.now()
    let rafId = 0

    const step = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(to * eased)
      if (p < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setVal(to)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [inView, to, duration])

  const formatted = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val))
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
