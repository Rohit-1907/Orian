import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'orian-theme'
const ThemeContext = createContext(null)

function readInitialMode() {
  if (typeof window === 'undefined') return 'dark'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved
  } catch {
    /* ignore storage errors */
  }
  return 'dark'
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(readInitialMode)
  const [systemPref, setSystemPref] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)')
    if (!mq) return undefined
    const onChange = (e) => setSystemPref(e.matches ? 'light' : 'dark')
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  const resolvedTheme = mode === 'system' ? systemPref : mode
  const isLight = resolvedTheme === 'light'

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.classList.toggle('dark', !isLight)
    root.classList.toggle('light', isLight)
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      /* ignore storage errors */
    }
  }, [mode, resolvedTheme, isLight])

  return (
    <ThemeContext.Provider value={{ mode, setMode, resolvedTheme, isLight }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    return { mode: 'dark', setMode: () => {}, resolvedTheme: 'dark', isLight: false }
  }
  return ctx
}
