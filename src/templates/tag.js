import React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import TagList from "../components/TagList"
import PostArchive from "../components/PostArchive"
import { tagSlug } from "../components/Tag"
import { localePath, t } from "../i18n"

const other = lang => (lang === "en" ? "pt" : "en")
const pathFor = (lang, tag) => localePath(lang, `/tags/${tagSlug(tag)}/`)

const TagTemplate = ({ pageContext, data, location }) => {
  const { tag } = pageContext
  const lang = pageContext.lang || "en"
  const posts = data.allMdx.nodes
  const total = data.allMdx.totalCount
  const tags = data.allTags.group

  return (
    <Layout location={location} wide lang={lang} alternatePath={pathFor(other(lang), tag)}>
      <header className="page-hero">
        <p className="eyebrow"><Link to={localePath(lang, "/tags/")}>{t(lang, "tags.eyebrow")}</Link> / {tag}</p>
        <h1 className="page-hero__title">{tag}</h1>
        <p className="page-hero__lede">{t(lang, "tag.lede", total, tag)}</p>
        <TagList
          lang={lang}
          tags={tags.map(g => g.fieldValue)}
          counts={Object.fromEntries(tags.map(g => [g.fieldValue, g.totalCount]))}
        />
      </header>
      <PostArchive posts={posts} />
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "tag.title", pageContext.tag)}
      lang={lang}
      pathname={pathFor(lang, pageContext.tag)}
      alternatePath={pathFor(other(lang), pageContext.tag)}
    />
  )
}

export const pageQuery = graphql`
  query ($tag: String, $lang: String = "en") {
    allMdx(
      limit: 2000
      sort: { frontmatter: { date: DESC } }
      filter: { frontmatter: { tags: { in: [$tag] } }, fields: { collection: { eq: "blog" }, lang: { eq: $lang } } }
    ) {
      totalCount
      nodes {
        ...PostCardFields
      }
    }
    allTags: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default TagTemplate
