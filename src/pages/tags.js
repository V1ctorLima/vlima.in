import React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import Illustration, { motifsForTopics } from "../components/Illustration"
import { tagSlug } from "../components/Tag"
import { localePath, swapLang, t } from "../i18n"

const TagsPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const groups = [...data.allMdx.group].sort((a, b) => b.totalCount - a.totalCount)
  const motifs = motifsForTopics(groups.map(g => g.fieldValue))

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/tags/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "tags.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "tags.title")}</h1>
        <p className="page-hero__lede">{t(lang, "tags.lede")}</p>
      </header>

      <div className="topic-grid">
        {groups.map(group => (
          <Link key={group.fieldValue} to={localePath(lang, `/tags/${tagSlug(group.fieldValue)}/`)} className="topic-card">
            <Illustration seed={`topic-${group.fieldValue}`} motif={motifs[group.fieldValue]} />
            <div className="topic-card__body">
              <span className="topic-card__name">{group.fieldValue}</span>
              <span className="topic-card__count">{t(lang, "tags.count", group.totalCount)}</span>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "tags.eyebrow")}
      lang={lang}
      pathname={localePath(lang, "/tags/")}
      alternatePath={swapLang("/tags/", lang === "en" ? "pt" : "en")}
    />
  )
}

export const pageQuery = graphql`
  query ($lang: String = "en") {
    allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default TagsPage
