import React from "react"
import { Link, graphql } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import Illustration from "./Illustration"
import { formatDate, localePath, t } from "../i18n"

// The visual that represents a post: its featured image when it has one,
// otherwise a generated illustration seeded from the slug.
export const PostVisual = ({ post, className = "" }) => {
  const fm = post.frontmatter
  const image = fm.featuredImage ? getImage(fm.featuredImage) : null
  if (image) {
    return <GatsbyImage image={image} alt="" className={`post-visual ${className}`} />
  }
  return <Illustration seed={fm.slug || fm.title} motif={fm.illustration} className={`post-visual ${className}`} />
}

const summary = post => {
  const d = post.frontmatter.description
  return d && d !== "TBD." ? d : post.excerpt
}

const PostCard = ({ post, variant = "row", index, pageLang }) => {
  const fm = post.frontmatter
  const lang = post.fields?.lang || "en"
  return (
    <article className={`post-card post-card--${variant}`}>
      <Link to={localePath(lang, `/blog/${fm.slug}/`)} className="post-card__link">
        <div className="post-card__visual">
          <PostVisual post={post} />
        </div>
        <div className="post-card__body">
          {index !== undefined && <span className="post-card__index">{String(index).padStart(3, "0")}</span>}
          <p className="post-card__meta">
            <time dateTime={fm.isoDate}>{formatDate(fm.isoDate, lang, "short")}</time>
            {fm.tags && fm.tags.length > 0 && <span> · {fm.tags.slice(0, 2).join(", ")}</span>}
            {pageLang && pageLang !== lang && <span className="lang-badge" title="In English">{lang.toUpperCase()}</span>}
          </p>
          <h3 className="post-card__title">{fm.title}</h3>
          <p className="post-card__excerpt">{summary(post)}</p>
          <span className="post-card__more">{t(lang, "post.read")}</span>
        </div>
      </Link>
    </article>
  )
}

export const postCardFields = graphql`
  fragment PostCardFields on Mdx {
    id
    excerpt(pruneLength: 180)
    fields {
      lang
    }
    frontmatter {
      date(formatString: "MMM D, YYYY")
      isoDate: date(formatString: "YYYY-MM-DD")
      year: date(formatString: "YYYY")
      title
      slug
      description
      tags
      illustration
      featuredImage {
        childImageSharp {
          gatsbyImageData(width: 600, placeholder: BLURRED, formats: [AUTO, WEBP, AVIF])
        }
      }
    }
  }
`

export default PostCard
