import * as React from "react"
import { graphql, useStaticQuery } from "gatsby"

const fmt = n => new Intl.NumberFormat("en-US").format(n)
const ordinal = n => {
  const s = ["th", "st", "nd", "rd"]
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

/* Small "credentials" card: public HackerOne numbers, pulled at build time. */
const HackerOneCard = () => {
  const { hackerOneProfile: h } = useStaticQuery(graphql`
    query {
      hackerOneProfile {
        url
        reputation
        rank
        signal
        impact
        signal_percentile
        impact_percentile
        report_count
        target_count
        created_at
        fetched_at
      }
    }
  `)
  if (!h) return null

  const since = new Date(h.created_at).getUTCFullYear()
  const asOf = new Date(h.fetched_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })

  return (
    <a className="h1-card" href={h.url} target="_blank" rel="noopener noreferrer" aria-label="HackerOne profile">
      <span className="h1-card__head">
        <span className="h1-card__title">HackerOne</span>
        <span className="h1-card__since">since {since} ↗</span>
      </span>
      <span className="h1-card__grid">
        <span className="h1-card__stat">
          <span className="h1-card__value">{fmt(h.reputation)}</span>
          <span className="h1-card__label">Reputation</span>
        </span>
        <span className="h1-card__stat">
          <span className="h1-card__value">#{fmt(h.rank)}</span>
          <span className="h1-card__label">Global rank</span>
        </span>
        <span className="h1-card__stat">
          <span className="h1-card__value">{h.impact.toFixed(2)}</span>
          <span className="h1-card__label">Impact · <mark>{ordinal(h.impact_percentile)} pct</mark></span>
        </span>
        <span className="h1-card__stat">
          <span className="h1-card__value">{h.signal.toFixed(2)}</span>
          <span className="h1-card__label">Signal · {ordinal(h.signal_percentile)} pct</span>
        </span>
      </span>
      <span className="h1-card__foot">
        {h.report_count} reports · {h.target_count} programs · as of {asOf}
      </span>
    </a>
  )
}

export default HackerOneCard
