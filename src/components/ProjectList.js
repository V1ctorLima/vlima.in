import React from "react"
import { Link, graphql } from "gatsby"
import { localePath, t } from "../i18n"

export const PROJECT_STATUSES = ["building", "released", "planned", "archived"]

export const ProjectStatus = ({ status, lang }) => (
  <span className={`idea-status project-status--${status}`}>{t(lang, `projects.status.${status}`)}</span>
)

// Where a project's card leads: straight to the project running on this site when it has a
// demo (the maps open the map itself), else to the project's page.
export const projectHref = (fm, lang) => localePath(lang, fm.demo || `/projects/${fm.slug}/`)

const ProjectList = ({ projects, lang = "en" }) => (
  <ol className="idea-list">
    {projects.map(project => {
      const fm = project.frontmatter
      return (
        <li key={project.id} className="idea-card">
          <Link to={projectHref(fm, lang)} className="idea-card__link">
            {fm.cover?.publicURL && (
              <img className="project-card__cover" src={fm.cover.publicURL} alt="" width="800" loading="lazy" />
            )}
            <span className="idea-card__chips">
              <ProjectStatus status={fm.status} lang={lang} />
              {fm.kind && <span className="idea-area">{t(lang, `projects.kind.${fm.kind}`)}</span>}
            </span>
            <h3 className="idea-card__title">{fm.title}</h3>
            <p className="idea-card__summary">{fm.description}</p>
            <p className="idea-card__tags">
              {[
                (fm.posts || []).length ? t(lang, "projects.countPosts", fm.posts.length) : null,
                (fm.ideas || []).length ? t(lang, "projects.countIdeas", fm.ideas.length) : null,
              ].filter(Boolean).join(" · ")}
            </p>
          </Link>
        </li>
      )
    })}
  </ol>
)

export const projectFields = graphql`
  fragment ProjectFields on Mdx {
    id
    fields {
      lang
    }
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
      posts
      ideas
      order
    }
  }
`

export default ProjectList
