import React from "react"
import Tag from "./Tag"

const TagList = ({ tags, counts, className = "", lang = "en" }) => {
  if (!tags || tags.length === 0) return null
  return (
    <div className={`tag-list ${className}`}>
      {tags.map(tag => (
        <Tag key={tag} tag={tag} count={counts ? counts[tag] : undefined} lang={lang} />
      ))}
    </div>
  )
}

export default TagList
