import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import TagList from "../components/TagList"
import TableOfContents from "../components/TableOfContents"
import ReadingProgress from "../components/ReadingProgress"
import { PostVisual } from "../components/PostCard"
import ProjectBacklinks from "../components/ProjectBacklinks"
import { formatDate, localePath, t } from "../i18n"

// Rough word count of the MDX source, ignoring code, JSX tags and markup.
const countWords = (raw = "") =>
  raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length

// The Markdown copy of the post, written by scripts/lib/post-markdown.mjs after the build.
const markdownPath = (lang, slug) => localePath(lang, `/blog/${slug}.md`)

const BlogPostTemplate = ({ data: { previous, next, mdx: post, projects }, children, location, pageContext }) => {
  const fm = post.frontmatter
  const lang = pageContext.lang || "en"
  const alt = pageContext.alternatePath
  const words = countWords(post.body)
  const minutes = Math.max(1, Math.round(words / 230))

  return (
    <Layout location={location} wide lang={lang} alternatePath={alt}>
      <ReadingProgress targetId="article-body" />
      <article className="post" itemScope itemType="http://schema.org/Article" id="top">
        <header className="post__header">
          {fm.tags && fm.tags.length > 0 && <TagList tags={fm.tags} className="post__tags" lang={lang} />}
          <h1 className="post__title" itemProp="headline">{fm.title}</h1>
          {fm.description && fm.description !== "TBD." && (
            <p className="post__dek" itemProp="description">{fm.description}</p>
          )}
          <dl className="post__meta">
            <div><dt>{t(lang, "post.published")}</dt><dd><time dateTime={fm.isoDate} itemProp="datePublished">{formatDate(fm.isoDate, lang)}</time></dd></div>
            <div><dt>{t(lang, "post.reading")}</dt><dd>{minutes} {t(lang, "post.min")}</dd></div>
            <div><dt>{t(lang, "post.words")}</dt><dd>{words.toLocaleString(lang === "pt" ? "pt-BR" : "en-US")}</dd></div>
            <div><dt>{t(lang, "post.author")}</dt><dd><Link to={localePath(lang, "/about/")} itemProp="author">Victor Lima</Link></dd></div>
            <div><dt>{t(lang, "post.format")}</dt><dd><a href={markdownPath(lang, fm.slug)} type="text/markdown">Markdown</a></dd></div>
          </dl>
          {alt && (
            <p className="post__translation" lang={lang === "en" ? "pt-BR" : "en"}>
              <span>{t(lang, "post.translationLede")}</span>{" "}
              <Link to={alt} hrefLang={lang === "en" ? "pt-BR" : "en"}>{t(lang, "post.translation")} →</Link>
            </p>
          )}
        </header>

        {fm.cover?.publicURL ? (
          <figure className="post__cover">
            <img src={fm.cover.publicURL} alt={fm.coverAlt || ""} width="800" height="480" />
          </figure>
        ) : (
          <figure className="post__hero">
            <PostVisual post={post} />
          </figure>
        )}

        <div className="post__layout">
          <aside className="post__aside">
            <TableOfContents items={post.tableOfContents?.items} lang={lang} />
          </aside>

          <div className="post__body prose" id="article-body" itemProp="articleBody">
            {children}
            <ProjectBacklinks projects={projects?.nodes} lang={lang} />
          </div>
        </div>

        <footer className="post__footer">
          <div className="author-card">
            <p className="author-card__label">{t(lang, "post.writtenBy")}</p>
            <p className="author-card__name">Victor Lima</p>
            <p className="author-card__bio">{t(lang, "post.bio")}</p>
            <Link to={localePath(lang, "/about/")} className="text-link">{t(lang, "post.more")}</Link>
          </div>

          {(previous || next) && (
            <nav className="post-pager" aria-label={t(lang, "post.moreArticles")}>
              {previous ? (
                <Link to={localePath(lang, `/blog/${previous.frontmatter.slug}/`)} rel="prev" className="post-pager__item">
                  <span className="post-pager__label">{t(lang, "post.prev")}</span>
                  <span className="post-pager__title">{previous.frontmatter.title}</span>
                </Link>
              ) : <span />}
              {next ? (
                <Link to={localePath(lang, `/blog/${next.frontmatter.slug}/`)} rel="next" className="post-pager__item post-pager__item--next">
                  <span className="post-pager__label">{t(lang, "post.next")}</span>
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
      pathname={localePath(pageContext.lang, `/blog/${post.frontmatter.slug}/`)}
      lang={pageContext.lang}
      alternatePath={pageContext.alternatePath}
    >
      <link rel="alternate" type="text/markdown" href={`https://vlima.in${markdownPath(pageContext.lang, post.frontmatter.slug)}`} />
    </Seo>
  )
}

export const pageQuery = graphql`
  query BlogPostBySlug($id: String!, $slug: String, $lang: String = "en", $previousPostId: String, $nextPostId: String) {
    projects: allMdx(
      sort: { frontmatter: { order: ASC } }
      filter: { fields: { collection: { eq: "projects" }, lang: { eq: $lang } }, frontmatter: { posts: { eq: $slug } } }
    ) {
      nodes {
        frontmatter {
          title
          slug
        }
      }
    }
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
        cover {
          publicURL
        }
        coverAlt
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
