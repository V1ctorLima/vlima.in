import * as React from "react"
import { graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import { PROJECT_STATUSES, ProjectCards, ProjectFeature, ProjectRows } from "../components/ProjectList"
import { localePath, swapLang, t } from "../i18n"

// Projects in three sizes, set by `highlight` in the frontmatter: one large with its picture,
// a few medium cards, and the rest a line each, what is being built or released first.
const ProjectsPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const projects = data.allMdx.nodes
  const sized = size => projects.filter(p => p.frontmatter.highlight === size)
  const rank = p => PROJECT_STATUSES.indexOf(p.frontmatter.status)
  const rest = projects.filter(p => !p.frontmatter.highlight).sort((a, b) => rank(a) - rank(b))

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/projects/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "projects.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "projects.title")}</h1>
        <p className="page-hero__lede">{t(lang, "projects.lede")}</p>
      </header>

      {sized("large").map(p => <ProjectFeature key={p.id} project={p} lang={lang} />)}
      <ProjectCards projects={sized("medium")} lang={lang} />

      <section className="ideas-group">
        <h2 className="ideas-group__title">{t(lang, "projects.more")} <span className="ideas-group__count">{rest.length}</span></h2>
        <ProjectRows projects={rest} lang={lang} />
      </section>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "projects.eyebrow")}
      description={t(lang, "projects.lede")}
      lang={lang}
      pathname={localePath(lang, "/projects/")}
      alternatePath={swapLang("/projects/", lang === "en" ? "pt" : "en")}
    />
  )
}

export const pageQuery = graphql`
  query ($lang: String = "en") {
    allMdx(
      sort: [{ frontmatter: { order: ASC } }, { frontmatter: { title: ASC } }]
      filter: { fields: { collection: { eq: "projects" }, lang: { eq: $lang } }, frontmatter: { slug: { ne: null } } }
    ) {
      nodes {
        ...ProjectFields
      }
    }
  }
`

export default ProjectsPage
