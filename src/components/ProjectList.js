import React from "react"
import { Link, graphql } from "gatsby"
import EntryRows from "./EntryRows"
import { localePath, t } from "../i18n"

export const PROJECT_STATUSES = ["building", "released", "planned", "archived"]

export const ProjectStatus = ({ status, lang }) => (
  <span className={`idea-status project-status--${status}`}>{t(lang, `projects.status.${status}`)}</span>
)

// Where a project's card leads: straight to the project running on this site when it has a
// demo (the maps open the map itself), else to the project's page.
export const projectHref = (fm, lang) => localePath(lang, fm.demo || `/projects/${fm.slug}/`)

const Chips = ({ fm, lang }) => (
  <span className="idea-card__chips">
    <ProjectStatus status={fm.status} lang={lang} />
    {fm.kind && <span className="idea-area">{t(lang, `projects.kind.${fm.kind}`)}</span>}
  </span>
)

// `highlight: large`: the project with the picture across the page.
export const ProjectFeature = ({ project, lang = "en" }) => {
  const fm = project.frontmatter
  const shot = fm.screenshot?.publicURL
  const picture = shot || fm.cover?.publicURL
  return (
    <article className="project-feature">
      {picture && (
        <Link to={projectHref(fm, lang)} className="project-feature__picture">
          <img src={picture} alt={(shot ? fm.screenshotAlt : fm.coverAlt) || fm.title} width="1964" height={shot ? "1104" : "982"} />
        </Link>
      )}
      <div className="project-feature__body">
        <div>
          <Chips fm={fm} lang={lang} />
          <h2 className="project-feature__title"><Link to={projectHref(fm, lang)}>{fm.title}</Link></h2>
        </div>
        <div>
          <p className="project-feature__summary">{fm.description}</p>
          <p className="project-feature__links">
            <Link to={projectHref(fm, lang)} className="button button--primary">{fm.demoLabel || t(lang, "projects.demoOpen")}</Link>
            {fm.demo && <Link to={localePath(lang, `/projects/${fm.slug}/`)} className="text-link">{t(lang, "projects.about")}</Link>}
          </p>
        </div>
      </div>
    </article>
  )
}

// `highlight: medium`: cards with the project's overview figure, side by side.
export const ProjectCards = ({ projects, lang = "en" }) => (
  <ul className="project-cards">
    {projects.map(project => {
      const fm = project.frontmatter
      return (
        <li key={project.id} className="idea-card">
          <Link to={projectHref(fm, lang)} className="idea-card__link">
            {fm.cover?.publicURL && (
              <img className="project-card__cover" src={fm.cover.publicURL} alt="" width="800" loading="lazy" />
            )}
            <Chips fm={fm} lang={lang} />
            <h2 className="idea-card__title">{fm.title}</h2>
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
  </ul>
)

// Every other project: a line each.
export const ProjectRows = ({ projects, lang = "en" }) => (
  <EntryRows
    rows={projects.map(({ id, frontmatter: fm }) => ({
      id,
      href: projectHref(fm, lang),
      title: fm.title,
      label: fm.kind && t(lang, `projects.kind.${fm.kind}`),
      status: <ProjectStatus status={fm.status} lang={lang} />,
    }))}
  />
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
      highlight
      screenshot {
        publicURL
      }
      screenshotAlt
      status
      kind
      repo
      repoPrivate
      demo
      demoLabel
      posts
      ideas
      order
    }
  }
`
