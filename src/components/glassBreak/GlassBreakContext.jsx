import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { captureViewportToCanvas } from './captureViewport.js'
import GlassBreakOverlay from './GlassBreakOverlay.jsx'

const GlassBreakContext = createContext(null)

export function GlassBreakProvider({ children }) {
  const navigate = useNavigate()
  const [transition, setTransition] = useState(null)
  const activeRef = useRef(false)

  const clearTransition = useCallback(() => {
    activeRef.current = false
    setTransition(null)
  }, [])

  useEffect(() => {
    const onPop = () => {
      if (activeRef.current) clearTransition()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [clearTransition])

  const triggerGlassBreak = useCallback(
    async ({ x, y, target, to = '/signup' }) => {
      if (activeRef.current) return

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      if (prefersReduced) {
        window.scrollTo(0, 0)
        navigate(to)
        return
      }

      activeRef.current = true

      let originX = x
      let originY = y
      if ((!originX && !originY) || originX === undefined || originY === undefined) {
        if (target?.getBoundingClientRect) {
          const rect = target.getBoundingClientRect()
          originX = rect.left + rect.width / 2
          originY = rect.top + rect.height / 2
        } else {
          originX = window.innerWidth / 2
          originY = window.innerHeight / 2
        }
      }

      try {
        const snapshot = await captureViewportToCanvas()
        setTransition({
          key: Date.now(),
          snapshot,
          originX,
          originY,
        })

        // Jump cleanly to top of target route without smooth-scroll drift
        const htmlEl = document.documentElement
        const prevBehavior = htmlEl.style.scrollBehavior
        htmlEl.style.scrollBehavior = 'auto'
        window.scrollTo(0, 0)
        navigate(to)
        requestAnimationFrame(() => {
          htmlEl.style.scrollBehavior = prevBehavior
        })
      } catch {
        activeRef.current = false
        navigate(to)
      }
    },
    [navigate],
  )

  return (
    <GlassBreakContext.Provider value={{ triggerGlassBreak, isShattering: Boolean(transition) }}>
      {children}
      {transition && (
        <GlassBreakOverlay
          key={transition.key}
          snapshot={transition.snapshot}
          originX={transition.originX}
          originY={transition.originY}
          onComplete={clearTransition}
        />
      )}
    </GlassBreakContext.Provider>
  )
}

export function useGlassBreak() {
  const ctx = useContext(GlassBreakContext)
  if (!ctx) {
    throw new Error('useGlassBreak must be used inside GlassBreakProvider')
  }
  return ctx
}

export function GlassLink({ to, onClick, ...props }) {
  const { triggerGlassBreak } = useGlassBreak()
  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      onClick?.(e)
      return
    }
    e.preventDefault()
    triggerGlassBreak({ x: e.clientX, y: e.clientY, target: e.currentTarget, to })
  }
  return <Link to={to} onClick={handleClick} {...props} />
}
