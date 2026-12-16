import React from "react"
import { Link } from "gatsby"

export const tagSlug = tag => tag.toLowerCase().replace(/\s+/g, "-")

const Tag = ({ tag, count }) => (
  <Link to={`/tags/${tagSlug(tag)}/`} className="tag" activeClassName="is-active">
    {tag}
    {count !== undefined && <span className="tag__count">{count}</span>}
  </Link>
)

export default Tag
