// Which platform an external link points to, so Markdown links can carry its icon.
// Plain JavaScript (no JSX) so the tests can import it directly.

export const PLATFORMS = [
  { key: "github", name: "GitHub", test: h => h === "github.com" || h.endsWith(".github.com") || h.endsWith(".github.io") },
  { key: "gitlab", name: "GitLab", test: h => h === "gitlab.com" },
  { key: "hackerone", name: "HackerOne", test: h => h === "hackerone.com" },
  { key: "linkedin", name: "LinkedIn", test: h => h === "linkedin.com" || h.endsWith(".linkedin.com") },
  { key: "youtube", name: "YouTube", test: h => h === "youtube.com" || h.endsWith(".youtube.com") || h === "youtu.be" },
  { key: "x", name: "X", test: h => h === "x.com" || h === "twitter.com" },
  { key: "wikipedia", name: "Wikipedia", test: h => h === "wikipedia.org" || h.endsWith(".wikipedia.org") },
  { key: "paper", name: "Paper", test: h => h === "arxiv.org" || h.endsWith(".acm.org") || h === "doi.org" || h.endsWith("usenix.org") },
  { key: "mitre", name: "MITRE", test: h => h === "attack.mitre.org" || h === "atlas.mitre.org" || h.endsWith("cve.org") || h === "nvd.nist.gov" },
  { key: "package", name: "Package", test: h => h.endsWith("npmjs.com") || h === "pypi.org" || h === "crates.io" || h === "pkg.go.dev" },
  { key: "docs", name: "Docs", test: h => /^(docs|developer|developers|learn)\./.test(h) || h.endsWith("readthedocs.io") },
]

// The site's own address: links to it are internal, not external.
export const isOwnSite = href => /^https?:\/\/(www\.)?vlima\.in(\/|$)/.test(href)
export const isExternal = href => /^https?:\/\//.test(href || "") && !isOwnSite(href)

export const platformOf = href => {
  try {
    const host = new URL(href).hostname.replace(/^www\./, "")
    return PLATFORMS.find(p => p.test(host)) || null
  } catch (e) {
    return null
  }
}

// A table cell that holds a number (12, 0.92, 3,000, 41%, ~2 s, +18 ms, 5x).
export const NUMERIC = /^[~≈<>±+\-−$€]?\s?\d[\d.,\s]*(%|x|×|ms|s|min|h|k|M|B|GB|MB|pp)?$/
export const isNumeric = text => NUMERIC.test(String(text).trim())

// ```lang title="file.py" {2,4-5}  ->  { language, title, highlight: Set {2, 4, 5} }
export const parseFence = (className = "", metastring = "") => {
  const language = (className.match(/language-([\w+-]+)/) || [])[1] || "text"
  const title = (metastring.match(/title="([^"]+)"/) || [])[1]
  const ranges = (metastring.replace(/"[^"]*"/g, "").match(/\{([\d,\s-]+)\}/) || [])[1]
  const highlight = new Set()
  if (ranges) {
    for (const part of ranges.split(",")) {
      const [a, b] = part.trim().split("-").map(Number)
      if (!Number.isFinite(a)) continue
      for (let n = a; n <= (Number.isFinite(b) ? b : a); n++) highlight.add(n)
    }
  }
  return { language, title, highlight }
}
