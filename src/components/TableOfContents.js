import React, { useEffect, useState } from "react"

// Flattens MDX's nested tableOfContents into [{ id, title, depth }].
export const flattenToc = (items = [], depth = 0) =>
  items.flatMap(item => [
    ...(item.url ? [{ id: item.url.replace(/^#/, ""), title: item.title, depth }] : []),
    ...flattenToc(item.items, item.url ? depth + 1 : depth),
  ])

const useActiveHeading = ids => {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    if (!ids.length) return undefined
    const onScroll = () => {
      const offset = 120
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top - offset <= 0) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [ids])

  return active
}

const TableOfContents = ({ items }) => {
  const flat = flattenToc(items)
  // Keep the outline readable: two levels at most.
  const minDepth = Math.min(...flat.map(i => i.depth))
  const entries = flat.filter(i => i.depth - minDepth < 2)
  const ids = React.useMemo(() => entries.map(e => e.id), [entries.map(e => e.id).join("|")]) // eslint-disable-line react-hooks/exhaustive-deps
  const active = useActiveHeading(ids)

  if (entries.length < 2) return null

  return (
    <nav className="toc" aria-label="Table of contents">
      <p className="toc__label">Contents</p>
      <ol className="toc__list">
        {entries.map(entry => (
          <li key={entry.id} className={`toc__item toc__item--d${entry.depth - minDepth}${entry.id === active ? " is-active" : ""}`}>
            <a href={`#${entry.id}`}>{entry.title}</a>
          </li>
        ))}
      </ol>
      <a className="toc__top" href="#top">Back to top ↑</a>
    </nav>
  )
}

export default TableOfContents
