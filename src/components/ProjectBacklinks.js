import React from "react"
import { Link } from "gatsby"
import { localePath, t } from "../i18n"

// "Part of": the projects that list this post or idea in their frontmatter.
const ProjectBacklinks = ({ projects, lang = "en" }) => {
  if (!projects || projects.length === 0) return null
  return (
    <aside className="project-backlinks" aria-label={t(lang, "projects.partOf")}>
      <span className="project-backlinks__label">{t(lang, "projects.partOf")}</span>
      {projects.map(p => (
        <Link key={p.frontmatter.slug} to={localePath(lang, `/projects/${p.frontmatter.slug}/`)}>
          {p.frontmatter.title}
        </Link>
      ))}
    </aside>
  )
}

export default ProjectBacklinks
