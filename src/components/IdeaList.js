import React from "react"
import { Link, graphql } from "gatsby"
import { localePath, t } from "../i18n"

export const STATUSES = ["building", "exploring", "idea", "shipped"]
export const AREAS = ["defense", "offense", "purple", "research"]

export const StatusChip = ({ status, lang }) => (
  <span className={`idea-status idea-status--${status}`}>{t(lang, `ideas.status.${status}`)}</span>
)

// Ideas as a list of cards: status, title, one-line pitch. `compact` is the home-page version.
const IdeaList = ({ ideas, lang = "en", compact = false }) => (
  <ol className={`idea-list${compact ? " idea-list--compact" : ""}`}>
    {ideas.map(idea => {
      const fm = idea.frontmatter
      return (
        <li key={idea.id} className="idea-card">
          <Link to={localePath(lang, `/ideas/${fm.slug}/`)} className="idea-card__link">
            <span className="idea-card__chips">
              <StatusChip status={fm.status} lang={lang} />
              {fm.area && <span className="idea-area">{t(lang, `ideas.area.${fm.area}`)}</span>}
            </span>
            <h3 className="idea-card__title">{fm.title}</h3>
            <p className="idea-card__summary">{fm.description}</p>
            {!compact && fm.tags && <p className="idea-card__tags">{fm.tags.join(" · ")}</p>}
          </Link>
        </li>
      )
    })}
  </ol>
)

export const ideaFields = graphql`
  fragment IdeaFields on Mdx {
    id
    fields {
      lang
    }
    frontmatter {
      title
      slug
      description
      status
      area
      tags
      order
      isoDate: date(formatString: "YYYY-MM-DD")
      updatedIso: updated(formatString: "YYYY-MM-DD")
    }
  }
`

export default IdeaList
