import React from "react"
import { MDXProvider } from "@mdx-js/react"
import Panel from "./Panel"
import CodeBlock from "./CodeBlock"
import {
  BookIcon, GitHubIcon, GitLabIcon, HackerOneIcon, LinkedInIcon, PackageIcon, PaperIcon, TargetIcon,
  WikipediaIcon, XIcon, YouTubeIcon,
} from "./Icons"

const textOf = node => {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  return textOf(node.props?.children)
}

// ```lang title="file.py" {2,4-5}  ->  { language, title, highlight: Set {2, 4, 5} }
const parseFence = (className = "", metastring = "") => {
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

const Pre = ({ children, ...rest }) => {
  const child = React.Children.only(children)
  if (child?.props) {
    const { className, metastring } = child.props
    const { language, title, highlight } = parseFence(className, metastring || rest.metastring)
    return <CodeBlock code={textOf(child.props.children)} language={language} title={title} highlight={highlight} />
  }
  return <pre {...rest}>{children}</pre>
}

// Headings get a hover anchor so any section can be linked directly.
const heading = Tag => ({ id, children, ...props }) => (
  <Tag id={id} {...props}>
    {children}
    {id && (
      <a className="heading-anchor" href={`#${id}`} aria-label="Link to this section">
        #
      </a>
    )}
  </Tag>
)

// GitHub-style alerts in plain Markdown:
//   > [!NOTE]
//   > Text
const ALERTS = { NOTE: "info", TIP: "success", IMPORTANT: "note", WARNING: "warning", CAUTION: "danger" }
const ALERT_TITLES = { NOTE: "Note", TIP: "Tip", IMPORTANT: "Important", WARNING: "Warning", CAUTION: "Caution" }

const stripMarker = (node, marker) => {
  if (typeof node === "string") return node.includes(marker) ? node.replace(marker, "").replace(/^\s+/, "") : node
  if (Array.isArray(node)) {
    let done = false
    return node.map(n => {
      if (done) return n
      const out = stripMarker(n, marker)
      if (out !== n) done = true
      return out
    })
  }
  if (node?.props?.children !== undefined) {
    const stripped = stripMarker(node.props.children, marker)
    return stripped === node.props.children ? node : React.cloneElement(node, {}, stripped)
  }
  return node
}

const Blockquote = ({ children, ...props }) => {
  const match = textOf(children).trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/)
  if (match) {
    const body = stripMarker(React.Children.toArray(children), match[0])
    return (
      <Panel type={ALERTS[match[1]]} title={ALERT_TITLES[match[1]]}>
        {body}
      </Panel>
    )
  }
  return <blockquote {...props}>{children}</blockquote>
}

// Wide tables scroll sideways instead of breaking the layout.
const Table = props => (
  <div className="table-wrap">
    <table {...props} />
  </div>
)

// Cells that hold a number (12, 0.92, 3,000, 41%, ~2 s, +18 ms, 5x) line up on the right
// in tabular figures, unless the Markdown already set an alignment.
const NUMERIC = /^[~≈<>±+\-−$€]?\s?\d[\d.,\s]*(%|x|×|ms|s|min|h|k|M|B|GB|MB|pp)?$/
const cell = Tag => ({ children, style, ...props }) => {
  const numeric = !style?.textAlign && NUMERIC.test(textOf(children).trim())
  return (
    <Tag style={style} className={numeric ? "num" : undefined} {...props}>
      {children}
    </Tag>
  )
}

/*
 * Links. External links open in a new tab and carry the icon of the platform
 * they point to (GitHub, HackerOne, MITRE ATT&CK, arXiv...), so a reader can see
 * where a link goes before clicking it. Unknown sites get a plain ↗.
 */
const PLATFORMS = [
  { test: h => h === "github.com" || h.endsWith(".github.com") || h === "gist.github.com", name: "GitHub", Icon: GitHubIcon },
  { test: h => h === "gitlab.com", name: "GitLab", Icon: GitLabIcon },
  { test: h => h === "hackerone.com", name: "HackerOne", Icon: HackerOneIcon },
  { test: h => h.endsWith("linkedin.com"), name: "LinkedIn", Icon: LinkedInIcon },
  { test: h => h.endsWith("youtube.com") || h === "youtu.be", name: "YouTube", Icon: YouTubeIcon },
  { test: h => h === "x.com" || h === "twitter.com", name: "X", Icon: XIcon },
  { test: h => h.endsWith("wikipedia.org"), name: "Wikipedia", Icon: WikipediaIcon },
  { test: h => h === "arxiv.org" || h.endsWith(".acm.org") || h === "doi.org" || h.endsWith("usenix.org"), name: "Paper", Icon: PaperIcon },
  { test: h => h === "attack.mitre.org" || h === "atlas.mitre.org" || h.endsWith("cve.org") || h === "nvd.nist.gov", name: "MITRE", Icon: TargetIcon },
  { test: h => h.endsWith("npmjs.com") || h === "pypi.org" || h === "crates.io" || h === "pkg.go.dev", name: "Package", Icon: PackageIcon },
  { test: h => /^(docs|developer|learn|developers)\./.test(h) || h.endsWith("readthedocs.io"), name: "Docs", Icon: BookIcon },
]

export const platformOf = href => {
  try {
    const host = new URL(href).hostname.replace(/^www\./, "")
    return PLATFORMS.find(p => p.test(host)) || null
  } catch (e) {
    return null
  }
}

const Anchor = ({ href = "", children, className, ...props }) => {
  const external = /^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?vlima\.in(\/|$)/.test(href)
  if (!external || (className && className.includes("heading-anchor"))) {
    return <a href={href} className={className} {...props}>{children}</a>
  }
  const platform = platformOf(href)
  return (
    <a
      href={href}
      className={`ext-link${platform ? " ext-link--platform" : ""}${className ? ` ${className}` : ""}`}
      target="_blank"
      rel="noopener noreferrer"
      data-platform={platform ? platform.name.toLowerCase() : undefined}
      {...props}
    >
      {platform && (
        <span className="ext-link__icon" title={platform.name}>
          <platform.Icon />
        </span>
      )}
      {children}
      <span className="ext-link__arrow" aria-hidden="true">↗</span>
    </a>
  )
}

// Images with a title become figures with a caption:  ![alt](img.png "Caption")
const Img = ({ title, alt, ...props }) =>
  title ? (
    <figure className="md-figure">
      <img alt={alt} loading="lazy" {...props} />
      <figcaption>{title}</figcaption>
    </figure>
  ) : (
    <img alt={alt} loading="lazy" {...props} />
  )

// House-style figures (see docs/FIGURES.md):
//   import pipeline from "./figure-1-pipeline.svg"
//   <Figure src={pipeline} alt="What the figure shows" n={1} caption="One sentence with the point." />
const Figure = ({ src, alt, n, caption, source }) => (
  <figure className="fig">
    <img src={src} alt={alt} loading="lazy" />
    {(caption || n) && (
      <figcaption>
        {n && <span className="fig__n">Figure {n}</span>}
        {caption}
        {source && <span className="fig__source"> Source: {source}</span>}
      </figcaption>
    )}
  </figure>
)

const components = {
  Panel,
  Figure,
  InfoPanel: props => <Panel type="info" {...props} />,
  WarningPanel: props => <Panel type="warning" {...props} />,
  DangerPanel: props => <Panel type="danger" {...props} />,
  SuccessPanel: props => <Panel type="success" {...props} />,
  NotePanel: props => <Panel type="note" {...props} />,
  CodeBlock,
  pre: Pre,
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  blockquote: Blockquote,
  table: Table,
  td: cell("td"),
  th: cell("th"),
  a: Anchor,
  img: Img,
}

export const MDXComponentsProvider = ({ children }) => {
  return <MDXProvider components={components}>{children}</MDXProvider>
}

export default components
