import * as React from "react"
import { graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostArchive from "../components/PostArchive"
import TagList from "../components/TagList"

const BlogPage = ({ data, location }) => {
  const posts = data.allMdx.nodes
  const tags = data.tags.group

  return (
    <Layout location={location} wide>
      <header className="page-hero">
        <p className="eyebrow">Writing</p>
        <h1 className="page-hero__title">Articles & notes</h1>
        <p className="page-hero__lede">
          Long-form pieces and working notes on security engineering, detection, automation and whatever I'm
          currently digging into. {posts.length} {posts.length === 1 ? "article" : "articles"} so far.
        </p>
        <TagList
          tags={tags.map(t => t.fieldValue)}
          counts={Object.fromEntries(tags.map(t => [t.fieldValue, t.totalCount]))}
        />
      </header>

      {posts.length > 0 ? (
        <PostArchive posts={posts} />
      ) : (
        <p>No articles yet. The first one is on its way.</p>
      )}
    </Layout>
  )
}

export const Head = () => <Seo title="Writing" />

export const pageQuery = graphql`
  query {
    allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { internal: { contentFilePath: { regex: "/content/blog/" } }, frontmatter: { slug: { ne: null } } }
    ) {
      nodes {
        ...PostCardFields
      }
    }
    tags: allMdx(filter: { internal: { contentFilePath: { regex: "/content/blog/" } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default BlogPage
