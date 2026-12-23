import * as React from "react"
import { Link } from "gatsby"

import AttackAtlas, { Sources, Technique } from "../components/AttackAtlas"
import Layout from "../components/Layout"
import Seo from "../components/Seo"
import { TACTICS, sourceTitle, stamp, startOf } from "../data/atlas"
import atlas from "../data/atlas.json"
import { pick } from "../data/maps"
import { localePath, swapLang, t } from "../i18n"

// The interactive supply chain atlas. The project page is /projects/supply-chain-atlas/.
const PATH = "/supply-chain-atlas/"

const AtlasPage = ({ location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const { incidents } = atlas
  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang(PATH, lang === "en" ? "pt" : "en")}>
      <article className="at-page">
        <header className="page-hero">
          <p className="eyebrow">{t(lang, "atlas.eyebrow")}</p>
          <h1 className="page-hero__title">{t(lang, "atlas.title")}</h1>
          <p className="page-hero__lede">{t(lang, "atlas.lede", incidents.length)}</p>
        </header>

        <AttackAtlas incidents={incidents} lang={lang} />

        <section className="at-how" aria-labelledby="at-how-title">
          <h2 id="at-how-title">{t(lang, "atlas.how.title")}</h2>
          <p>{t(lang, "atlas.how.facts")}</p>
          <p>{t(lang, "atlas.how.signals")}</p>
          <p><Link to={localePath(lang, "/projects/supply-chain-atlas/")}>{t(lang, "atlas.project")}</Link></p>
        </section>

        <section className="at-text" aria-labelledby="at-text-title">
          <h2 id="at-text-title">{t(lang, "atlas.text.title")}</h2>
          <p>{t(lang, "atlas.text.lede")}</p>
          {incidents.map(i => (
            <details key={i.id} id={`text-${i.id}`}>
              <summary>{pick(i.name, lang)} <span className="at-kicker">{stamp(startOf(i).slice(0, 7), lang)}</span></summary>
              <p>{pick(i.summary, lang)}</p>
              <ol>
                {i.steps.map((s, n) => (
                  <li key={n}>
                    <strong>{pick(TACTICS[s.tactic], lang)}.</strong> {pick(s.what, lang)} <Technique id={s.technique} />
                    {s.signal && <span className="at-text__signal">{pick(sourceTitle(s.signal.source), lang)}: {pick(s.signal.what, lang)}</span>}
                  </li>
                ))}
              </ol>
              <p><strong>{t(lang, "atlas.impact")}</strong> {pick(i.impact, lang)}</p>
              <Sources urls={i.sources} lang={lang} />
            </details>
          ))}
        </section>
      </article>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "atlas.title")}
      description={t(lang, "atlas.description", atlas.incidents.length)}
      lang={lang}
      pathname={localePath(lang, PATH)}
      alternatePath={swapLang(PATH, lang === "en" ? "pt" : "en")}
      image={lang === "pt" ? "/og/supply-chain-atlas.pt.png" : "/og/supply-chain-atlas.png"}
    />
  )
}

export default AtlasPage
