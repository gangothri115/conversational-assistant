
'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('app-theme')
    const useDark = saved ? saved === 'dark' : true

    document.documentElement.classList.toggle('dark', useDark)
    document.documentElement.classList.toggle('light', !useDark)
    setDark(useDark)
  }, [])

  const toggleTheme = () => {
    const nextDark = !dark

    document.documentElement.classList.toggle('dark', nextDark)
    document.documentElement.classList.toggle('light', !nextDark)

    localStorage.setItem('app-theme', nextDark ? 'dark' : 'light')
    setDark(nextDark)
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-card-foreground shadow-sm hover:opacity-80"
    >
      <span>{dark ? '☀️' : '🌙'}</span>
      <span>{dark ? 'Light mode' : 'Dark mode'}</span>
    </button>
  )
}
