import * as React from "react"
import { graphql, useStaticQuery } from "gatsby"

const fmt = n => new Intl.NumberFormat("en-US").format(n)

/* GitHub numbers beside the HackerOne card, pulled at build time.
   Without numbers (API unreachable and no snapshot) it stays a plain link card. */
const GitHubCard = () => {
  const { gitHubProfile: g } = useStaticQuery(graphql`
    query {
      gitHubProfile {
        username
        url
        created_at
        followers
        public_repos
        stars
        fetched_at
      }
    }
  `)
  if (!g) return null

  const stats = [
    [g.public_repos, "Public repos"],
    [g.followers, "Followers"],
    [g.stars, "Stars"],
  ].filter(([v]) => typeof v === "number")
  const since = g.created_at ? new Date(g.created_at).getUTCFullYear() : null
  const asOf = g.fetched_at
    ? new Date(g.fetched_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
    : null

  return (
    <a className="h1-card gh-card" href={g.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
      <span className="h1-card__head">
        <span className="h1-card__title">GitHub</span>
        <span className="h1-card__since">{since ? `since ${since} ` : ""}↗</span>
      </span>
      {stats.length > 0 && (
        <span className="h1-card__grid gh-card__grid">
          {stats.map(([value, label]) => (
            <span className="h1-card__stat" key={label}>
              <span className="h1-card__value">{fmt(value)}</span>
              <span className="h1-card__label">{label}</span>
            </span>
          ))}
        </span>
      )}
      <span className="h1-card__foot">
        @{g.username}
        {asOf ? ` · as of ${asOf}` : " · code, tools and this blog's source"}
      </span>
    </a>
  )
}

export default GitHubCard
