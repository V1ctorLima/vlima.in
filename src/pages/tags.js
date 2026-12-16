import React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import Illustration, { motifsForTopics } from "../components/Illustration"
import { tagSlug } from "../components/Tag"

const TagsPage = ({ data, location }) => {
  const groups = [...data.allMdx.group].sort((a, b) => b.totalCount - a.totalCount)
  const motifs = motifsForTopics(groups.map(g => g.fieldValue))

  return (
    <Layout location={location} wide>
      <header className="page-hero">
        <p className="eyebrow">Topics</p>
        <h1 className="page-hero__title">Browse by topic</h1>
        <p className="page-hero__lede">Every subject I've written about, with the number of articles in each.</p>
      </header>

      <div className="topic-grid">
        {groups.map(group => (
          <Link key={group.fieldValue} to={`/tags/${tagSlug(group.fieldValue)}/`} className="topic-card">
            <Illustration seed={`topic-${group.fieldValue}`} motif={motifs[group.fieldValue]} />
            <div className="topic-card__body">
              <span className="topic-card__name">{group.fieldValue}</span>
              <span className="topic-card__count">
                {group.totalCount} {group.totalCount === 1 ? "article" : "articles"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  )
}

export const Head = () => <Seo title="Topics" />

export const pageQuery = graphql`
  query {
    allMdx(filter: { internal: { contentFilePath: { regex: "/content/blog/" } } }) {
      group(field: { frontmatter: { tags: SELECT } }) {
        fieldValue
        totalCount
      }
    }
  }
`

export default TagsPage
