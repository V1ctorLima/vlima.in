import React from "react"
import { Link } from "gatsby"
import { localePath } from "../i18n"

export const tagSlug = tag => tag.toLowerCase().replace(/\s+/g, "-")

const Tag = ({ tag, count, lang = "en" }) => (
  <Link to={localePath(lang, `/tags/${tagSlug(tag)}/`)} className="tag" activeClassName="is-active">
    {tag}
    {count !== undefined && <span className="tag__count">{count}</span>}
  </Link>
)

export default Tag
