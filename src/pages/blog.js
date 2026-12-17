import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostArchive from "../components/PostArchive"
import TagList from "../components/TagList"
import { localePath, swapLang, t } from "../i18n"

// /blog/ lists every post in English; /pt/blog/ lists the ones translated to Portuguese.
const BlogPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const posts = data.allMdx.nodes
  const tags = data.tags.group

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/blog/", lang === "en" ? "pt" : "en")}>
      <header className="page-hero">
        <p className="eyebrow">{t(lang, "blog.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "blog.title")}</h1>
        <p className="page-hero__lede">{t(lang, "blog.lede", posts.length)}</p>
        {lang === "en" ? (
          <TagList
            tags={tags.map(tag => tag.fieldValue)}
            counts={Object.fromEntries(tags.map(tag => [tag.fieldValue, tag.totalCount]))}
          />
        ) : (
          <p><Link className="text-link" to={localePath("en", "/blog/")} hrefLang="en">{t(lang, "blog.otherLang")}</Link></p>
        )}
      </header>

      {posts.length > 0 ? <PostArchive posts={posts} /> : <p>{t(lang, "blog.empty")}</p>}
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={lang === "pt" ? "Blog em português" : "Blog"}
      lang={lang}
      pathname={localePath(lang, "/blog/")}
      alternatePath={swapLang("/blog/", lang === "en" ? "pt" : "en")}
    />
  )
}

export const pageQuery = graphql`
  query ($lang: String = "en") {
    allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } }, frontmatter: { slug: { ne: null } } }
    ) {
      nodes {
        ...PostCardFields
      }
    }
    tags: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: "en" } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default BlogPage
