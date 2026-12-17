import React, { useEffect, useState } from "react"
import { MoonIcon, SunIcon } from "./Icons"

const ThemeToggle = () => {
  const [theme, setTheme] = useState(null)

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "light")
  }, [])

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark"
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem("theme", next)
    } catch (e) {
      // Private mode or storage disabled: the theme still applies for this visit.
    }
    setTheme(next)
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Toggle dark mode">
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

export default ThemeToggle
