import * as React from "react"
import { graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import ProjectList, { PROJECT_STATUSES } from "../components/ProjectList"
import { localePath, swapLang, t } from "../i18n"

// Projects: what exists or is being built, grouped by status, each linked to posts and ideas.
const ProjectsPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const projects = data.allMdx.nodes
  const groups = PROJECT_STATUSES.map(status => ({ status, projects: projects.filter(p => p.frontmatter.status === status) })).filter(g => g.projects.length)

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/projects/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "projects.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "projects.title")}</h1>
        <p className="page-hero__lede">{t(lang, "projects.lede")}</p>
      </header>

      {groups.map(group => (
        <section key={group.status} className="ideas-group">
          <h2 className="ideas-group__title">
            {t(lang, `projects.status.${group.status}`)} <span className="ideas-group__count">{group.projects.length}</span>
          </h2>
          <ProjectList projects={group.projects} lang={lang} />
        </section>
      ))}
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
