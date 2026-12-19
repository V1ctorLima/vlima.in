import * as React from "react"
import { Link, graphql } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import LogPipelineMap, { BlogLinks } from "../components/LogPipelineMap"
import { GOLDEN_RULES, NODES, REFS, STAGES, pick } from "../data/log-pipeline"
import { localePath, swapLang, t } from "../i18n"

// The log pipeline map: an interactive cheat sheet of how security logs should
// flow, from collection to search. The project page is /projects/log-pipeline-map/.
const PATH = "/log-pipeline/"

const groups = lang => [
  ...STAGES.filter(s => s.id !== "access").map(s => ({ id: s.id, title: pick(s.title, lang), nodes: NODES.filter(n => n.stage === s.id || (s.id === "store" && n.stage === "access")) })),
  { id: "cross", title: t(lang, "pipeline.cross"), nodes: NODES.filter(n => n.stage === "cross") },
]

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
          {groups(lang).map(g => (
            <div key={g.id} className="pl-sheet__group">
              <h3 className="pl-sheet__stage">{g.title}</h3>
              <div className="pl-sheet__cards">
                {g.nodes.map(n => (
                  <div key={n.id} className="pl-sheet__card" id={`sheet-${n.id}`}>
                    <h4>{pick(n.title, lang)}</h4>
                    <p className="pl-sheet__tech">{pick(n.tech, lang)}</p>
                    <p>{pick(n.summary, lang)}</p>
                    <ul>
                      {pick(n.practices, lang).map(p => <li key={p}>{p}</li>)}
                    </ul>
                    <p className="pl-sheet__pitfall"><strong>{t(lang, "pipeline.pitfall")}</strong> {pick(n.pitfall, lang)}</p>
                    <BlogLinks node={n} lang={lang} posts={posts} quiet />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="pl-refs" aria-labelledby="pl-refs-title">
          <h2 id="pl-refs-title">{t(lang, "pipeline.refsTitle")}</h2>
          <p className="pl-sheet__lede">{t(lang, "pipeline.refsLede")}</p>
          <ul>
            {Object.entries(REFS).map(([id, r]) => <li key={id}><a href={r.url} rel="noopener noreferrer" target="_blank">{r.title}</a></li>)}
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
