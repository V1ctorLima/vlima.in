import React from "react"
import { Link } from "gatsby"

// One entry per line: title, description when there is one, a small label and a status chip.
// Used by the ideas page and by the smaller projects, so both lists scan the same way.
const EntryRows = ({ rows }) => (
  <ul className="entry-rows">
    {rows.map(row => (
      <li key={row.id}>
        <Link to={row.href} className={`entry-row${row.description ? "" : " entry-row--slim"}`}>
          <h3 className="entry-row__title">{row.title}</h3>
          {row.description && <p className="entry-row__summary">{row.description}</p>}
          {row.label && <span className="entry-row__label">{row.label}</span>}
          <span className="entry-row__status">{row.status}</span>
        </Link>
      </li>
    ))}
  </ul>
)

export default EntryRows
