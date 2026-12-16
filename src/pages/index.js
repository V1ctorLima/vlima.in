import * as React from "react"
import { Link, graphql } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"

import HackerOneCard from "../components/HackerOneCard"
import GitHubCard from "../components/GitHubCard"
import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostCard from "../components/PostCard"
import TagList from "../components/TagList"
import Illustration from "../components/Illustration"

const FOCUS = [
  {
    title: "Agentic triage",
    body: "Agents that investigate every alert, people who own every decision, and the roles that appear between them.",
    motif: "network",
  },
  {
    title: "Detection as code",
    body: "Detections as software: in git, tested in CI, shipped by merge and measured in production.",
    motif: "layers",
  },
  {
    title: "Threat hunting & detection",
    body: "From a hypothesis to a hunt to a rule that fires next time, with some maths for the noisy parts.",
    motif: "signal",
  },
]

const INTRO =
  "I design security operations where agents do the first look and people make the call. Detection as code, agentic triage, threat hunting, and the architecture that keeps it honest."

const tagCounts = tags => Object.fromEntries(tags.map(t => [t.fieldValue, t.totalCount]))

const FocusGrid = () => (
  <div className="focus-grid">
    {FOCUS.map(item => (
      <div className="focus-card" key={item.title}>
        <div className="focus-card__art">
          <Illustration seed={item.title} motif={item.motif} />
        </div>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
      </div>
    ))}
  </div>
)

/* Sticky profile on the left, a numbered log of articles on the right. */
const HomeFieldNotes = ({ posts, tags }) => (
  <div className="fn-home">
    <aside className="fn-profile">
      <StaticImage src="../images/avatar-github.jpg" alt="Victor Lima" placeholder="blurred" layout="fixed" width={88} height={88} className="avatar" />
      <h1 className="fn-profile__name"><span className="marker">Victor Lima</span></h1>
      <p className="fn-profile__role">Security engineer · Agentic SOC</p>
      <p className="fn-profile__bio">{INTRO}</p>
      <ul className="fn-profile__links">
        <li><a href="https://github.com/V1ctorLima">GitHub ↗</a></li>
        <li><a href="https://www.linkedin.com/in/victorlimasec/">LinkedIn ↗</a></li>
        <li><a href="/rss.xml">RSS ↗</a></li>
        <li><a href="https://hackerone.com/r31dxtreme">HackerOne ↗</a></li>
        <li><Link to="/about/">About →</Link></li>
      </ul>
      <HackerOneCard />
      <GitHubCard />
      <p className="fn-profile__label">Topics</p>
      <TagList tags={tags.map(t => t.fieldValue)} counts={tagCounts(tags)} />
    </aside>
    <section className="fn-log">
      <p className="fn-log__label">Log · {posts.length} entries</p>
      {posts.map((post, i) => (
        <PostCard key={post.id} post={post} variant="log" index={posts.length - i} />
      ))}
      <p className="fn-log__more"><Link to="/blog/">Full archive →</Link></p>
      <div className="fn-focus">
        <p className="fn-log__label">Currently working on</p>
        <FocusGrid />
      </div>
    </section>
  </div>
)

const IndexPage = ({ data, location }) => (
  <Layout location={location} wide>
    <HomeFieldNotes posts={data.allMdx.nodes} tags={data.tags.group} />
  </Layout>
)

export const Head = () => <Seo title="Victor Lima" />

export const pageQuery = graphql`
  query {
    allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { internal: { contentFilePath: { regex: "/content/blog/" } }, frontmatter: { slug: { ne: null } } }
      limit: 10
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

export default IndexPage
