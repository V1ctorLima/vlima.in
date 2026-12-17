import React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import TagList from "../components/TagList"
import PostArchive from "../components/PostArchive"

const TagTemplate = ({ pageContext, data, location }) => {
  const { tag } = pageContext
  const posts = data.allMdx.nodes
  const total = data.allMdx.totalCount
  const tags = data.allTags.group

  return (
    <Layout location={location} wide>
      <header className="page-hero">
        <p className="eyebrow"><Link to="/tags/">Topics</Link> / {tag}</p>
        <h1 className="page-hero__title">{tag}</h1>
        <p className="page-hero__lede">
          {total} {total === 1 ? "article" : "articles"} tagged with “{tag}”.
        </p>
        <TagList
          tags={tags.map(t => t.fieldValue)}
          counts={Object.fromEntries(tags.map(t => [t.fieldValue, t.totalCount]))}
        />
      </header>
      <PostArchive posts={posts} />
    </Layout>
  )
}

export const Head = ({ pageContext }) => <Seo title={`Articles about ${pageContext.tag}`} />

export const pageQuery = graphql`
  query ($tag: String) {
    allMdx(
      limit: 2000
      sort: { frontmatter: { date: DESC } }
      filter: { frontmatter: { tags: { in: [$tag] } }, fields: { collection: { eq: "blog" }, lang: { eq: "en" } } }
    ) {
      totalCount
      nodes {
        ...PostCardFields
      }
    }
    allTags: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: "en" } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default TagTemplate
