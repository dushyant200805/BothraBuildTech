import { useEffect, useMemo, useState } from 'react'
import ThemeContext from './themeContext.js'

function getInitialTheme() {
  let storedTheme = null
  try {
    storedTheme = localStorage.getItem('bothra-theme')
  } catch {
    // Storage can be unavailable (private mode, blocked cookies)
  }
  if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('bothra-theme', theme)
    } catch {
      // Ignore storage errors; the theme still applies for this visit
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0E1424' : '#F7F7F4')
    }
  }, [theme])

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => setTheme((current) => current === 'light' ? 'dark' : 'light'),
  }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
