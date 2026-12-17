import React, { useState } from "react"
import { Highlight, Prism } from "prism-react-renderer"

// Extra grammars that prism-react-renderer does not bundle. They register
// themselves on the global Prism, so expose it before loading them.
const g = typeof globalThis !== "undefined" ? globalThis : window
g.Prism = Prism
require("prismjs/components/prism-bash")
require("prismjs/components/prism-powershell")
require("prismjs/components/prism-toml")
require("prismjs/components/prism-docker")
require("prismjs/components/prism-ini")
require("prismjs/components/prism-diff")

const ALIASES = { sh: "bash", shell: "bash", zsh: "bash", console: "bash", ps1: "powershell", dockerfile: "docker", conf: "ini" }

const LABELS = {
  js: "JavaScript", javascript: "JavaScript", jsx: "JSX", ts: "TypeScript", typescript: "TypeScript", tsx: "TSX",
  py: "Python", python: "Python", bash: "Shell", powershell: "PowerShell", json: "JSON", yaml: "YAML", yml: "YAML",
  toml: "TOML", sql: "SQL", go: "Go", rust: "Rust", docker: "Dockerfile", ini: "Config", diff: "Diff",
  markdown: "Markdown", md: "Markdown", css: "CSS", html: "HTML", markup: "HTML", text: "Text",
}

// No inline colours: tokens are coloured by CSS (see .code-block in fieldnotes.css)
// so the same markup works in light and dark mode.
// Prism names tokens after grammar parts ("tag", "title", "number"...), which
// collide with the site's own classes (.tag is a topic chip). Prefix them.
const tokenClass = className =>
  (className || "")
    .split(/\s+/)
    .filter(Boolean)
    .map(c => (c === "token" ? c : `tok-${c}`))
    .join(" ")

const NO_THEME = { plain: {}, styles: [] }

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    if (!navigator.clipboard) return
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      },
      () => {}
    )
  }
  return (
    <button type="button" className="code-block__copy" onClick={copy} aria-label="Copy code">
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

/**
 * Fenced code block. The info string can carry a title and lines to highlight:
 *   ```python title="detect.py" {3,7-9}
 */
const CodeBlock = ({ code, language = "text", title, highlight }) => {
  const lang = ALIASES[language] || language
  const known = Boolean(Prism.languages[lang])
  const source = code.replace(/\n$/, "")
  const lines = source.split("\n").length

  return (
    <figure className="code-block">
      <figcaption className="code-block__bar">
        <span className="code-block__title">{title || LABELS[lang] || lang}</span>
        <CopyButton text={source} />
      </figcaption>
      <Highlight code={source} language={known ? lang : "text"} theme={NO_THEME} prism={Prism}>
        {({ tokens, getLineProps, getTokenProps }) => (
          // A wide block scrolls sideways, so it must be reachable by keyboard (WCAG 2.1.1).
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          <pre className={`code-block__pre${lines > 6 && known && lang !== "text" ? " has-lines" : ""}`} tabIndex={0}>
            <code>
              {tokens.map((line, i) => {
                const { style, ...lineProps } = getLineProps({ line })
                return (
                  <span key={i} {...lineProps} className={`code-line ${lineProps.className || ""}${highlight && highlight.has(i + 1) ? " is-highlighted" : ""}`}>
                    {line.filter(token => !token.empty).map((token, key) => {
                      const { style: _s, className, ...tokenProps } = getTokenProps({ token })
                      return <span key={key} {...tokenProps} className={tokenClass(className)} />
                    })}
                    {"\n"}
                  </span>
                )
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </figure>
  )
}

export default CodeBlock
