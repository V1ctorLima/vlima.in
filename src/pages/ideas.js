import * as React from "react"
import { graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import IdeaList, { AREAS } from "../components/IdeaList"
import { localePath, swapLang, t } from "../i18n"

// Ideas: projects and research I want to do, grouped by area; each card shows how far along it is.
const IdeasPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const ideas = data.allMdx.nodes
  const groups = AREAS.map(area => ({ area, ideas: ideas.filter(i => i.frontmatter.area === area) })).filter(g => g.ideas.length)

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/ideas/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "ideas.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "ideas.title")}</h1>
        <p className="page-hero__lede">{t(lang, "ideas.lede")}</p>
        <p className="ideas-legend">{t(lang, "ideas.statusHelp")}</p>
      </header>

      {groups.map(group => (
        <section key={group.area} className="ideas-group">
          <h2 className="ideas-group__title">{t(lang, `ideas.area.${group.area}`)} <span className="ideas-group__count">{group.ideas.length}</span></h2>
          <p className="ideas-group__lede">{t(lang, `ideas.areaLede.${group.area}`)}</p>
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
