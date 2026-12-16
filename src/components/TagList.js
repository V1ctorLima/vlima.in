import React from "react"
import Tag from "./Tag"

const TagList = ({ tags, counts, className = "" }) => {
  if (!tags || tags.length === 0) return null
  return (
    <div className={`tag-list ${className}`}>
      {tags.map(tag => (
        <Tag key={tag} tag={tag} count={counts ? counts[tag] : undefined} />
      ))}
    </div>
  )
}

export default TagList
