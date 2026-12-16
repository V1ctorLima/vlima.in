import React from "react"
import { MDXProvider } from "@mdx-js/react"
import Panel from "./Panel"
import CodeBlock from "./CodeBlock"

const textOf = node => {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  return textOf(node.props?.children)
}

// ```lang title="file.py"  ->  { language, title }
const parseFence = (className = "", metastring = "") => {
  const language = (className.match(/language-([\w+-]+)/) || [])[1] || "text"
  const title = (metastring.match(/title="([^"]+)"/) || [])[1]
  return { language, title }
}

const Pre = ({ children, ...rest }) => {
  const child = React.Children.only(children)
  if (child?.props) {
    const { className, metastring } = child.props
    const { language, title } = parseFence(className, metastring || rest.metastring)
    return <CodeBlock code={textOf(child.props.children)} language={language} title={title} />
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
  img: Img,
}

export const MDXComponentsProvider = ({ children }) => {
  return <MDXProvider components={components}>{children}</MDXProvider>
}

export default components
