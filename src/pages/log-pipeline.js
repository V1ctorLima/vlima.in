import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import LogPipelineMap, { BlogLinks, ToolList, Why } from "../components/LogPipelineMap"
import { GOLDEN_RULES } from "../data/log-pipeline"
import { pick } from "../data/maps"
import { ALL_REFS, AWESOME, MAPS, MATURITY, MAP_LIST, TARGET } from "../data/process-maps"
import { DAC_REPOS } from "../data/tools"
import { localePath, swapLang, t } from "../i18n"

// The maps of the process, starting with log ingestion and zooming into detection: an
// interactive cheat sheet. The project page is /projects/log-pipeline-map/.
const PATH = "/log-pipeline/"

// The cheat sheet: every box of every map, by stage.
const groups = (map, lang) => [
  ...map.STAGES.filter(s => !map.alias[s.id]).map(s => ({ id: s.id, title: pick(s.title, lang), nodes: map.NODES.filter(n => map.stageOf(n) === s.id) })),
  { id: `${map.id}-cross`, title: t(lang, `pipeline.cross.${map.id}`), nodes: map.NODES.filter(n => n.stage === "cross") },
]
const ext = { rel: "noopener noreferrer", target: "_blank" }

const LogPipelinePage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const posts = data.posts.nodes.map(n => ({ slug: n.frontmatter.slug, title: n.frontmatter.title, tags: n.frontmatter.tags || [] }))
  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang(PATH, lang === "en" ? "pt" : "en")}>
      <article className="pl-page">
        <header className="page-hero">
          <p className="eyebrow">{t(lang, "pipeline.eyebrow")}</p>
          <h1 className="page-hero__title">{t(lang, "pipeline.title")}</h1>
          <p className="page-hero__lede">{t(lang, "pipeline.lede")}</p>
          <p className="pl-page__meta">
            {t(lang, "pipeline.disclaimer")}{" "}
            <Link to={localePath(lang, "/projects/log-pipeline-map/")}>{t(lang, "pipeline.project")}</Link>
          </p>
        </header>

        <LogPipelineMap lang={lang} posts={posts} />

        <section className="pl-rules" aria-labelledby="pl-rules-title">
          <h2 id="pl-rules-title">{t(lang, "pipeline.rules.title")}</h2>
          <ol>
            {pick(GOLDEN_RULES, lang).map(rule => <li key={rule}>{rule}</li>)}
          </ol>
        </section>

        <section className="pl-sheet" aria-labelledby="pl-sheet-title">
          <h2 id="pl-sheet-title">{t(lang, "pipeline.sheet.title")}</h2>
          <p className="pl-sheet__lede">{t(lang, "pipeline.sheet.lede")}</p>
          {MAP_LIST.map(map => (
            <div key={map.id} className="pl-sheet__map" id={`sheet-map-${map.id}`}>
              <h3 className="pl-sheet__maptitle">{t(lang, "pipeline.sheet.map", pick(MAPS.find(m => m.id === map.id).title, lang))}</h3>
              {groups(map, lang).map(g => (
                <div key={g.id} className="pl-sheet__group">
                  <h4 className="pl-sheet__stage">{g.title}</h4>
                  <div className="pl-sheet__cards">
                    {g.nodes.map(n => (
                      <div key={n.id} className="pl-sheet__card" id={`sheet-${n.id}`}>
                        <h5>{pick(n.title, lang)}</h5>
                        <p className="pl-sheet__tech">{pick(n.tech, lang)}</p>
                        <p>{pick(n.summary, lang)}</p>
                        {n.why && <Why node={n} lang={lang} />}
                        <ul>
                          {pick(n.practices, lang).map(p => <li key={p}>{p}</li>)}
                        </ul>
                        <p className="pl-sheet__pitfall"><strong>{t(lang, "pipeline.pitfall")}</strong> {pick(n.pitfall, lang)}</p>
                        <ToolList node={n} lang={lang} />
                        <BlogLinks node={n} lang={lang} posts={posts} quiet />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
          <p className="pl-sheet__note">{t(lang, "pipeline.toolsNote")}</p>
        </section>

        <section className="pl-target" aria-labelledby="pl-target-title">
          <h2 id="pl-target-title">{t(lang, "pipeline.target.title")}</h2>
          <p className="pl-sheet__lede">{t(lang, "pipeline.target.lede")}</p>
          <ol>
            {pick(TARGET, lang).map(item => <li key={item}>{item}</li>)}
          </ol>
          <h3>{t(lang, "pipeline.target.maturity")}</h3>
          <ul className="pl-target__models">
            {MATURITY.map(m => <li key={m.url}><a href={m.url} {...ext}>{m.title}</a></li>)}
          </ul>
        </section>

        <section className="pl-dac" aria-labelledby="pl-dac-title">
          <h2 id="pl-dac-title">{t(lang, "pipeline.dac.title")}</h2>
          <p className="pl-sheet__lede">{t(lang, "pipeline.dac.lede")}</p>
          <ul className="pl-dac__list">
            {DAC_REPOS.map(r => (
              <li key={r.id}>
                <a href={r.url} {...ext}>{r.repo}</a>
                <span className="pl-dac__kind">{t(lang, `pipeline.dac.kind.${r.kind}`)}</span>
                <p>{pick(r.note, lang)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="pl-refs" aria-labelledby="pl-refs-title">
          <h2 id="pl-refs-title">{t(lang, "pipeline.refsTitle")}</h2>
          <p className="pl-sheet__lede">{t(lang, "pipeline.refsLede")}</p>
          <ul>
            {Object.entries(ALL_REFS).map(([id, r]) => <li key={id}><a href={r.url} {...ext}>{r.title}</a></li>)}
          </ul>
          <h3 id="pl-awesome-title">{t(lang, "pipeline.awesome.title")}</h3>
          <p className="pl-sheet__lede">{t(lang, "pipeline.awesome.lede")}</p>
          <ul className="pl-awesome">
            {AWESOME.map(a => <li key={a.repo}><a href={a.url} {...ext}>{a.repo}</a>: {pick(a.note, lang)}</li>)}
          </ul>
        </section>
      </article>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "pipeline.title")}
      description={t(lang, "pipeline.description")}
      lang={lang}
      pathname={localePath(lang, PATH)}
      alternatePath={swapLang(PATH, lang === "en" ? "pt" : "en")}
    />
  )
}

// Blog posts in the page's language, so each box can link the posts about it.
export const pageQuery = graphql`
  query ($lang: String = "en") {
    posts: allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } } }
    ) {
      nodes {
        frontmatter {
          slug
          title
          tags
        }
      }
    }
  }
`

export default LogPipelinePage
