import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostCard from "../components/PostCard"
import IdeaList from "../components/IdeaList"
import { ProjectStatus } from "../components/ProjectList"
import { GitHubIcon } from "../components/Icons"
import { localePath, t } from "../i18n"

const ProjectTemplate = ({ data: { mdx: project, posts, ideas }, children, location, pageContext }) => {
  const fm = project.frontmatter
  const lang = pageContext.lang || "en"

  return (
    <Layout location={location} wide lang={lang} alternatePath={pageContext.alternatePath}>
      <article className="post post--idea" id="top">
        <header className="post__header">
          <p className="eyebrow"><Link to={localePath(lang, "/projects/")}>{t(lang, "projects.back")}</Link></p>
          <h1 className="post__title">{fm.title}</h1>
          {fm.description && <p className="post__dek">{fm.description}</p>}
          <dl className="post__meta">
            <div><dt>{t(lang, "projects.status")}</dt><dd><ProjectStatus status={fm.status} lang={lang} /></dd></div>
            {fm.kind && <div><dt>{t(lang, "projects.kind")}</dt><dd>{t(lang, `projects.kind.${fm.kind}`)}</dd></div>}
            <div>
              <dt>{t(lang, "projects.repo")}</dt>
              <dd>
                {fm.repo && !fm.repoPrivate ? (
                  <a className="project-repo" href={fm.repo}><GitHubIcon /> {fm.repo.replace(/^https:\/\/github\.com\//, "")}</a>
                ) : (
                  t(lang, fm.repoPrivate ? "projects.repoPrivate" : "projects.repoNone")
                )}
              </dd>
            </div>
            {fm.demo && (
              <div>
                <dt>{t(lang, "projects.demo")}</dt>
                <dd><Link className="project-demo" to={localePath(lang, fm.demo)}>{t(lang, "projects.demoOpen")}</Link></dd>
              </div>
            )}
          </dl>
        </header>

        {fm.cover?.publicURL && (
          <figure className="project__cover">
            <a href={fm.cover.publicURL} title={t(lang, "projects.coverOpen")}>
              <img src={fm.cover.publicURL} alt={fm.coverAlt || ""} width="800" />
            </a>
          </figure>
        )}

        <div className="post__layout">
          <aside className="post__aside" />
          <div className="post__body prose">
            {children}
            {posts.nodes.length > 0 && (
              <section className="project-links">
                <h2>{t(lang, "projects.writing")}</h2>
                {posts.nodes.map(post => <PostCard key={post.id} post={post} variant="log" />)}
              </section>
            )}
            {ideas.nodes.length > 0 && (
              <section className="project-links">
                <h2>{t(lang, "projects.ideas")}</h2>
                <IdeaList ideas={ideas.nodes} lang={lang} compact />
              </section>
            )}
          </div>
        </div>
      </article>
    </Layout>
  )
}

export const Head = ({ data: { mdx: project }, pageContext }) => (
  <Seo
    title={project.frontmatter.title}
    description={project.frontmatter.description}
    lang={pageContext.lang}
    pathname={localePath(pageContext.lang, `/projects/${project.frontmatter.slug}/`)}
    alternatePath={pageContext.alternatePath}
  />
)

export const pageQuery = graphql`
  query ProjectById($id: String!, $lang: String!, $posts: [String], $ideas: [String]) {
    mdx(id: { eq: $id }) {
      frontmatter {
        title
        slug
        description
        cover {
          publicURL
        }
        coverAlt
        status
        kind
        repo
        repoPrivate
        demo
      }
    }
    posts: allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } }, frontmatter: { slug: { in: $posts } } }
    ) {
      nodes {
        ...PostCardFields
      }
    }
    ideas: allMdx(filter: { fields: { collection: { eq: "ideas" }, lang: { eq: $lang } }, frontmatter: { slug: { in: $ideas } } }) {
      nodes {
        ...IdeaFields
      }
    }
  }
`

export default ProjectTemplate
