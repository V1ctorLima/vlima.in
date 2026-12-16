import * as React from "react"
import { graphql, useStaticQuery } from "gatsby"

const fmt = n => (typeof n === "number" ? new Intl.NumberFormat("en-US").format(n) : "—")

/* GitHub numbers under the HackerOne card, same layout, pulled at build time. */
const GitHubCard = () => {
  const { gitHubProfile: g } = useStaticQuery(graphql`
    query {
      gitHubProfile {
        username
        url
        created_at
        followers
        following
        public_repos
        public_gists
        stars
        fetched_at
      }
    }
  `)
  if (!g) return null

  const since = g.created_at ? new Date(g.created_at).getUTCFullYear() : null
  const asOf = g.fetched_at
    ? new Date(g.fetched_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
    : null
  const years = g.created_at
    ? Math.floor((new Date(g.fetched_at || Date.now()) - new Date(g.created_at)) / (365.25 * 24 * 3600 * 1000))
    : null
  const stats = [
    [g.followers, "Followers"],
    [g.following, "Following"],
    [g.public_repos, "Public repos"],
    // stars only once there are some; until then, how long the account has been around
    g.stars > 0 ? [g.stars, "Stars earned"] : [years, "Years on GitHub"],
  ]

  return (
    <a className="h1-card gh-card" href={g.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
      <span className="h1-card__head">
        <span className="h1-card__title">GitHub</span>
        <span className="h1-card__since">{since ? `since ${since} ↗` : "↗"}</span>
      </span>
      <span className="h1-card__grid">
        {stats.map(([value, label]) => (
          <span className="h1-card__stat" key={label}>
            <span className="h1-card__value">{fmt(value)}</span>
            <span className="h1-card__label">{label}</span>
          </span>
        ))}
      </span>
      <span className="h1-card__foot">
        @{g.username}
        {typeof g.public_gists === "number" ? ` · ${g.public_gists} ${g.public_gists === 1 ? "gist" : "gists"}` : ""}
        {asOf ? ` · as of ${asOf}` : ""}
      </span>
    </a>
  )
}

export default GitHubCard
