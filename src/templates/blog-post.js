import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import TagList from "../components/TagList"
import TableOfContents from "../components/TableOfContents"
import ReadingProgress from "../components/ReadingProgress"
import { PostVisual } from "../components/PostCard"

// Rough word count of the MDX source, ignoring code, JSX tags and markup.
const countWords = (raw = "") =>
  raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length

const BlogPostTemplate = ({ data: { previous, next, mdx: post }, children, location }) => {
  const fm = post.frontmatter
  const words = countWords(post.body)
  const minutes = Math.max(1, Math.round(words / 230))

  return (
    <Layout location={location} wide>
      <ReadingProgress targetId="article-body" />
      <article className="post" itemScope itemType="http://schema.org/Article" id="top">
        <header className="post__header">
          {fm.tags && fm.tags.length > 0 && <TagList tags={fm.tags} className="post__tags" />}
          <h1 className="post__title" itemProp="headline">{fm.title}</h1>
          {fm.description && fm.description !== "TBD." && (
            <p className="post__dek" itemProp="description">{fm.description}</p>
          )}
          <dl className="post__meta">
            <div><dt>Published</dt><dd><time dateTime={fm.isoDate} itemProp="datePublished">{fm.date}</time></dd></div>
            <div><dt>Reading</dt><dd>{minutes} min</dd></div>
            <div><dt>Words</dt><dd>{words.toLocaleString("en-US")}</dd></div>
            <div><dt>Author</dt><dd><Link to="/about/" itemProp="author">Victor Lima</Link></dd></div>
          </dl>
        </header>

        <figure className="post__hero">
          <PostVisual post={post} />
        </figure>

        <div className="post__layout">
          <aside className="post__aside">
            <TableOfContents items={post.tableOfContents?.items} />
          </aside>

          <div className="post__body prose" id="article-body" itemProp="articleBody">
            {children}
          </div>
        </div>

        <footer className="post__footer">
          <div className="author-card">
            <p className="author-card__label">Written by</p>
            <p className="author-card__name">Victor Lima</p>
            <p className="author-card__bio">
              Security engineer building the agentic SOC: detection as code, agentic triage and threat hunting. I write here about what works, what breaks and why.
            </p>
            <Link to="/about/" className="text-link">More about me →</Link>
          </div>

          {(previous || next) && (
            <nav className="post-pager" aria-label="More articles">
              {previous ? (
                <Link to={`/blog/${previous.frontmatter.slug}/`} rel="prev" className="post-pager__item">
                  <span className="post-pager__label">← Previous</span>
                  <span className="post-pager__title">{previous.frontmatter.title}</span>
                </Link>
              ) : <span />}
              {next ? (
                <Link to={`/blog/${next.frontmatter.slug}/`} rel="next" className="post-pager__item post-pager__item--next">
                  <span className="post-pager__label">Next →</span>
                  <span className="post-pager__title">{next.frontmatter.title}</span>
                </Link>
              ) : <span />}
            </nav>
          )}
        </footer>
      </article>
    </Layout>
  )
}

export const Head = ({ data: { mdx: post }, pageContext }) => {
  const description = post.frontmatter.description && post.frontmatter.description !== "TBD." ? post.frontmatter.description : post.excerpt
  return (
    <Seo
      title={post.frontmatter.title}
      description={description}
      type="article"
      image={pageContext.ogImage}
      pathname={`/blog/${post.frontmatter.slug}/`}
    />
  )
}

export const pageQuery = graphql`
  query BlogPostBySlug($id: String!, $previousPostId: String, $nextPostId: String) {
    mdx(id: { eq: $id }) {
      id
      excerpt(pruneLength: 160)
      body
      tableOfContents(maxDepth: 3)
      frontmatter {
        title
        slug
        date(formatString: "MMMM D, YYYY")
        isoDate: date(formatString: "YYYY-MM-DD")
        description
        tags
        illustration
        featuredImage {
          childImageSharp {
            gatsbyImageData(width: 1200, placeholder: BLURRED, formats: [AUTO, WEBP, AVIF])
          }
        }
      }
    }
    previous: mdx(id: { eq: $previousPostId }) {
      frontmatter {
        title
        slug
      }
    }
    next: mdx(id: { eq: $nextPostId }) {
      frontmatter {
        title
        slug
      }
    }
  }
`

export default BlogPostTemplate
