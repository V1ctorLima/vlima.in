import React from "react"
import { Link } from "gatsby"
import "@fontsource-variable/ibm-plex-sans"
import "@fontsource-variable/ibm-plex-sans/wght-italic.css"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/ibm-plex-mono/600.css"
import "../styles/layout.css"
import "../styles/fieldnotes.css"
import { GitHubIcon, LinkedInIcon, MailIcon, RssIcon } from "./Icons"
import ThemeToggle from "./ThemeToggle"
import { localePath, t } from "../i18n"

// Home is the introduction, About the longer story; Topics stays in the footer and on the blog.
const NAV = [
  { path: "/", key: "nav.home", match: p => p === "/" },
  { path: "/blog/", key: "nav.blog", match: p => p.startsWith("/blog") || p.startsWith("/tags") },
  { path: "/ideas/", key: "nav.ideas", match: p => p.startsWith("/ideas") },
  { path: "/projects/", key: "nav.projects", match: p => p.startsWith("/projects") || p.startsWith("/log-pipeline") || p.startsWith("/supply-chain-atlas") },
  { path: "/about/", key: "nav.about", match: p => p.startsWith("/about") },
]

/*
 * EN | PT switch. alternatePath is the same page in the other language; pages
 * without a translation pass nothing and the switch leads to the other
 * language's home.
 */
const LangSwitch = ({ lang, alternatePath }) => {
  const target = lang === "en" ? "pt" : "en"
  const href = alternatePath || localePath(target, "/")
  const title = alternatePath
    ? target === "pt" ? "Ler em português" : "Read in English"
    : target === "pt" ? "Sem tradução desta página: ir para o início em português" : "Go to the English home page"
  return (
    <span className="lang-switch" aria-label={t(lang, "lang.switch")}>
      {["en", "pt"].map(l =>
        l === lang ? (
          <span key={l} className="lang-switch__item is-active" aria-current="true">{l.toUpperCase()}</span>
        ) : (
          <Link key={l} to={href} className={`lang-switch__item${alternatePath ? "" : " is-fallback"}`} hrefLang={l} title={title}>
            {l.toUpperCase()}
          </Link>
        )
      )}
    </span>
  )
}

const openMail = e => {
  e.preventDefault()
  window.location.href = "mailto:" + ["me", "vlima.in"].join("@")
}

const Layout = ({ location, children, wide = false, lang = "en", alternatePath }) => {
  const pathname = (location?.pathname || "/").replace(/^\/pt(\/|$)/, "/")

  return (
    <div className="site">
      <a className="skip-link" href="#main">{t(lang, "skip")}</a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to={localePath(lang, "/")} className="wordmark" aria-label="Victor Lima, home">
            <span className="wordmark__mark" aria-hidden="true">§</span>
            <span className="wordmark__text">vlima<span className="wordmark__dot">.</span>in</span>
          </Link>

          <nav className="site-nav" aria-label="Main">
            {NAV.map(item => (
              <Link key={item.path} to={localePath(lang, item.path)} className={item.match(pathname) ? "is-active" : undefined}>
                {t(lang, item.key)}
              </Link>
            ))}
          </nav>

          <div className="site-actions">
            <a href="https://github.com/V1ctorLima" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            <a href="https://www.linkedin.com/in/victorlimasec/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
            <a href="/rss.xml" aria-label="RSS feed"><RssIcon /></a>
            <LangSwitch lang={lang} alternatePath={alternatePath} />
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
          </div>
          <div className="site-footer__links">
            <Link to={localePath(lang, "/blog/")}>{t(lang, "nav.blog")}</Link>
            <Link to={localePath(lang, "/ideas/")}>{t(lang, "nav.ideas")}</Link>
            <Link to={localePath(lang, "/projects/")}>{t(lang, "nav.projects")}</Link>
            <Link to={localePath(lang, "/tags/")}>{t(lang, "nav.topics")}</Link>
            <Link to={localePath(lang, "/about/")}>{t(lang, "nav.about")}</Link>
            <a href="/rss.xml">RSS</a>
            <a href="#contact" onClick={openMail}><MailIcon /> Email</a>
            <Link to={localePath(lang, "/privacy/")}>{t(lang, "footer.privacy")}</Link>
          </div>
        </div>
        <p className="site-footer__copy">© 2023–{new Date().getFullYear()} Victor Lima</p>
      </footer>
    </div>
  )
}

export default Layout
