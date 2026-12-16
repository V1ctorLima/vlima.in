import * as React from "react"
import { Link, graphql } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostCard from "../components/PostCard"
import TagList from "../components/TagList"
import Illustration from "../components/Illustration"
import DESIGN from "../design"

const FOCUS = [
  {
    title: "Agentic triage",
    body: "Designing agent workflows that investigate alerts with an analyst, and the new roles that appear around them.",
    motif: "network",
    palette: "clay",
  },
  {
    title: "Detection as code",
    body: "Treating detections like software: versioned, tested, reviewed and shipped through a pipeline.",
    motif: "layers",
    palette: "sage",
  },
  {
    title: "Threat hunting & detection",
    body: "Finding the signal in noisy telemetry, from hypotheses and hunts to the math behind correlation.",
    motif: "signal",
    palette: "sky",
  },
]

const INTRO =
  "I build detection and response systems for security teams. Lately that means agentic workflows for alert triage, detection as code and the architecture that holds it all together."

const tagCounts = tags => Object.fromEntries(tags.map(t => [t.fieldValue, t.totalCount]))

const FocusGrid = () => (
  <div className="focus-grid">
    {FOCUS.map(item => (
      <div className="focus-card" key={item.title}>
        <div className="focus-card__art">
          <Illustration seed={item.title} motif={item.motif} palette={item.palette} />
        </div>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
      </div>
    ))}
  </div>
)

/* A. Editorial: big statement, illustration, featured article. */
const HomeEditorial = ({ posts, tags }) => {
  const [featured, ...rest] = posts
  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">Security engineer · Detection & response</p>
          <h1 className="hero__title">Notes on detection engineering, agentic triage and the systems behind them.</h1>
          <div className="hero__intro">
            <StaticImage src="../images/avatar_redondo2.jpeg" alt="Victor Lima" placeholder="blurred" layout="fixed" width={48} height={48} className="avatar" />
            <p>I'm <Link to="/about/">Victor Lima</Link>. {INTRO}</p>
          </div>
          <div className="hero__actions">
            <Link to="/blog/" className="button button--primary">Read the writing</Link>
            <Link to="/about/" className="button">About me</Link>
          </div>
        </div>
        <div className="hero__art">
          <Illustration seed="vlima-home-3" motif="network" palette="clay" title="Illustration of a network of connected nodes" />
        </div>
      </section>

      {featured && (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Latest writing</h2>
            <Link to="/blog/" className="text-link">All articles →</Link>
          </div>
          <PostCard post={featured} variant="feature" />
          {rest.length > 0 && (
            <div className="post-grid">
              {rest.slice(0, 3).map(post => <PostCard key={post.id} post={post} variant="tile" />)}
            </div>
          )}
        </section>
      )}

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">What I write about</h2>
        </div>
        <FocusGrid />
        <TagList tags={tags.map(t => t.fieldValue)} counts={tagCounts(tags)} className="tag-list--spaced" />
      </section>
    </>
  )
}

/* B. Field notes: sticky profile on the left, a chronological log on the right. */
const HomeFieldNotes = ({ posts, tags }) => (
  <div className="fn-home">
    <aside className="fn-profile">
      <StaticImage src="../images/avatar_redondo2.jpeg" alt="Victor Lima" placeholder="blurred" layout="fixed" width={88} height={88} className="avatar" />
      <h1 className="fn-profile__name">Victor Lima</h1>
      <p className="fn-profile__role">Security engineer · Detection & response</p>
      <p className="fn-profile__bio">{INTRO}</p>
      <ul className="fn-profile__links">
        <li><a href="https://github.com/V1ctorLima">GitHub ↗</a></li>
        <li><a href="https://www.linkedin.com/in/victorlimasec/">LinkedIn ↗</a></li>
        <li><a href="/rss.xml">RSS ↗</a></li>
        <li><Link to="/about/">About →</Link></li>
      </ul>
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

/* C. Detection lab: dark console hero with stats and a bento grid of articles. */
const HomeLab = ({ posts, tags }) => {
  const [featured, ...rest] = posts
  return (
    <>
      <section className="lab-hero">
        <p className="lab-hero__prompt"><span>~/vlima</span> $ whoami</p>
        <h1 className="lab-hero__title">
          Building <em>detection systems</em>, agentic triage and the engineering behind them.
        </h1>
        <p className="lab-hero__intro">{INTRO}</p>
        <div className="hero__actions">
          <Link to="/blog/" className="button button--primary">Read the writing</Link>
          <Link to="/about/" className="button">About me</Link>
        </div>
        <dl className="lab-stats">
          <div><dt>Articles</dt><dd>{posts.length}</dd></div>
          <div><dt>Topics</dt><dd>{tags.length}</dd></div>
          <div><dt>Last update</dt><dd>{featured ? featured.frontmatter.date : "Soon"}</dd></div>
          <div><dt>Focus</dt><dd>Agentic triage</dd></div>
        </dl>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title"><span className="lab-index">01</span> Latest signals</h2>
          <Link to="/blog/" className="text-link">All articles →</Link>
        </div>
        <div className="bento">
          {featured && <PostCard post={featured} variant="feature" />}
          {rest.slice(0, 4).map(post => <PostCard key={post.id} post={post} variant="tile" />)}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title"><span className="lab-index">02</span> Research areas</h2>
        </div>
        <FocusGrid />
      </section>
    </>
  )
}

const HOMES = { editorial: HomeEditorial, fieldnotes: HomeFieldNotes, lab: HomeLab }

const IndexPage = ({ data, location }) => {
  const Home = HOMES[DESIGN]
  return (
    <Layout location={location} wide>
      <Home posts={data.allMdx.nodes} tags={data.tags.group} />
    </Layout>
  )
}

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
