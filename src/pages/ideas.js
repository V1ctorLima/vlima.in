import * as React from "react"
import { graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import IdeaList, { STATUSES, StatusChip } from "../components/IdeaList"
import { localePath, swapLang, t } from "../i18n"

// Ideas: projects and research I want to do, grouped by how far along they are.
const IdeasPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const ideas = data.allMdx.nodes
  const groups = STATUSES.map(status => ({ status, ideas: ideas.filter(i => i.frontmatter.status === status) })).filter(g => g.ideas.length)

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/ideas/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "ideas.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "ideas.title")}</h1>
        <p className="page-hero__lede">{t(lang, "ideas.lede")}</p>
        <p className="ideas-legend">{t(lang, "ideas.statusHelp")}</p>
      </header>

      {groups.map(group => (
        <section key={group.status} className="ideas-group">
          <h2 className="archive__label"><StatusChip status={group.status} lang={lang} /> <span className="ideas-group__count">{group.ideas.length}</span></h2>
          <IdeaList ideas={group.ideas} lang={lang} />
        </section>
      ))}
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "ideas.eyebrow")}
      description={t(lang, "ideas.lede")}
      lang={lang}
      pathname={localePath(lang, "/ideas/")}
      alternatePath={swapLang("/ideas/", lang === "en" ? "pt" : "en")}
    />
  )
}

export const pageQuery = graphql`
  query ($lang: String = "en") {
    allMdx(
      sort: [{ frontmatter: { order: ASC } }, { frontmatter: { title: ASC } }]
      filter: { fields: { collection: { eq: "ideas" }, lang: { eq: $lang } }, frontmatter: { slug: { ne: null } } }
    ) {
      nodes {
        ...IdeaFields
      }
    }
  }
`

export default IdeasPage
