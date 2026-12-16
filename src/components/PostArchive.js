import React from "react"
import PostCard from "./PostCard"

export const groupByYear = posts =>
  posts.reduce((acc, post) => {
    const year = post.frontmatter.year
    const last = acc[acc.length - 1]
    if (last && last.year === year) last.posts.push(post)
    else acc.push({ year, posts: [post] })
    return acc
  }, [])

const PostArchive = ({ posts }) => (
  <div className="archive">
    {groupByYear(posts).map(group => (
      <section key={group.year} className="archive__year">
        <h2 className="archive__label">{group.year}</h2>
        <div className="archive__posts">
          {group.posts.map(post => (
            <PostCard key={post.id} post={post} variant="row" />
          ))}
        </div>
      </section>
    ))}
  </div>
)

export default PostArchive
