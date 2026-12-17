import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import TableOfContents from "../components/TableOfContents"
import { StatusChip } from "../components/IdeaList"
import ProjectBacklinks from "../components/ProjectBacklinks"
import { formatDate, localePath, t } from "../i18n"

const IdeaTemplate = ({ data: { mdx: idea, projects }, children, location, pageContext }) => {
  const fm = idea.frontmatter
  const lang = pageContext.lang || "en"

  return (
    <Layout location={location} wide lang={lang} alternatePath={pageContext.alternatePath}>
      <article className="post post--idea" id="top">
        <header className="post__header">
          <p className="eyebrow"><Link to={localePath(lang, "/ideas/")}>{t(lang, "ideas.back")}</Link></p>
          <h1 className="post__title">{fm.title}</h1>
          {fm.description && <p className="post__dek">{fm.description}</p>}
          <dl className="post__meta">
            <div><dt>{t(lang, "ideas.status")}</dt><dd><StatusChip status={fm.status} lang={lang} /></dd></div>
            <div><dt>{t(lang, "ideas.updated")}</dt><dd><time dateTime={fm.updatedIso || fm.isoDate}>{formatDate(fm.updatedIso || fm.isoDate, lang)}</time></dd></div>
            {fm.area && <div><dt>{t(lang, "ideas.area")}</dt><dd>{t(lang, `ideas.area.${fm.area}`)}</dd></div>}
            {fm.tags && <div><dt>Tags</dt><dd>{fm.tags.join(", ")}</dd></div>}
          </dl>
        </header>

        <div className="post__layout">
          <aside className="post__aside">
            <TableOfContents items={idea.tableOfContents?.items} lang={lang} />
          </aside>
          <div className="post__body prose">
            {children}
            <ProjectBacklinks projects={projects?.nodes} lang={lang} />
          </div>
        </div>
      </article>
    </Layout>
  )
}

export const Head = ({ data: { mdx: idea }, pageContext }) => (
  <Seo
    title={idea.frontmatter.title}
    description={idea.frontmatter.description}
    lang={pageContext.lang}
    pathname={localePath(pageContext.lang, `/ideas/${idea.frontmatter.slug}/`)}
    alternatePath={pageContext.alternatePath}
  />
)

export const pageQuery = graphql`
  query IdeaById($id: String!, $slug: String, $lang: String = "en") {
    projects: allMdx(
      sort: { frontmatter: { order: ASC } }
      filter: { fields: { collection: { eq: "projects" }, lang: { eq: $lang } }, frontmatter: { ideas: { eq: $slug } } }
    ) {
      nodes {
        frontmatter {
          title
          slug
        }
      }
    }
    mdx(id: { eq: $id }) {
      tableOfContents(maxDepth: 2)
      frontmatter {
        title
        slug
        description
        status
        area
        tags
        isoDate: date(formatString: "YYYY-MM-DD")
        updatedIso: updated(formatString: "YYYY-MM-DD")
      }
    }
  }
`

export default IdeaTemplate
