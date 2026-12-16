import React from "react"
import { Link } from "gatsby"
import "@fontsource-variable/inter"
import "@fontsource-variable/source-serif-4/opsz.css"
import "@fontsource-variable/source-serif-4/opsz-italic.css"
import "@fontsource-variable/jetbrains-mono"
import "../styles/layout.css"
import "../styles/designs/fieldnotes.css"
import "../styles/designs/lab.css"
import { GitHubIcon, LinkedInIcon, MailIcon, RssIcon } from "./Icons"
import ThemeToggle from "./ThemeToggle"
import DESIGN from "../design"

const MARKS = { editorial: "v", fieldnotes: "§", lab: ">_" }

const NAV = [
  { to: "/blog/", label: "Writing", match: p => p.startsWith("/blog") },
  { to: "/tags/", label: "Topics", match: p => p.startsWith("/tags") },
  { to: "/about/", label: "About", match: p => p.startsWith("/about") },
]

const openMail = e => {
  e.preventDefault()
  window.location.href = "mailto:" + ["me", "vlima.in"].join("@")
}

const Layout = ({ location, children, wide = false }) => {
  const pathname = location?.pathname || "/"

  return (
    <div className="site">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="wordmark" aria-label="Victor Lima, home">
            <span className="wordmark__mark" aria-hidden="true">{MARKS[DESIGN]}</span>
            <span className="wordmark__text">vlima<span className="wordmark__dot">.</span>in</span>
          </Link>

          <nav className="site-nav" aria-label="Main">
            {NAV.map(item => (
              <Link key={item.to} to={item.to} className={item.match(pathname) ? "is-active" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-actions">
            <a href="https://github.com/V1ctorLima" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            <a href="https://www.linkedin.com/in/victorlimasec/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
            <a href="/rss.xml" aria-label="RSS feed"><RssIcon /></a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className={wide ? "site-main site-main--wide" : "site-main"}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <p className="site-footer__name">Victor Lima</p>
            <p className="site-footer__tag">Security engineering, detection and the things I am learning along the way.</p>
          </div>
          <div className="site-footer__links">
            <Link to="/blog/">Writing</Link>
            <Link to="/tags/">Topics</Link>
            <Link to="/about/">About</Link>
            <a href="/rss.xml">RSS</a>
            <a href="#contact" onClick={openMail}><MailIcon /> Email</a>
            <Link to="/privacy/">Privacy</Link>
          </div>
        </div>
        <p className="site-footer__copy">© 2023–{new Date().getFullYear()} Victor Lima</p>
      </footer>
    </div>
  )
}

export default Layout
