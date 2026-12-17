import * as React from "react"
import { Link, graphql } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"

import HackerOneCard from "../components/HackerOneCard"
import GitHubCard from "../components/GitHubCard"
import Layout from "../components/Layout"
import Seo from "../components/Seo"
import PostCard from "../components/PostCard"
import Illustration from "../components/Illustration"
import IdeaList from "../components/IdeaList"
import { GitHubIcon, LinkedInIcon, RssIcon, HackerOneIcon } from "../components/Icons"
import { localePath, swapLang, t } from "../i18n"

/*
 * The home page is the introduction: who I am, what I think and what I'm
 * working on, in a few paragraphs. The About page has the longer story and
 * the facts (background, how I write, contact).
 */
const INTRO = {
  en: {
    hello: "Hi, I'm Victor.",
    role: "Security engineer · Agentic SOC",
    body: [
      <>I'm a security engineer. I build the systems a security team uses to notice an attack and respond to it: the detections, the pipelines they run on and, more and more, the <mark>AI agents that investigate what those detections find</mark>.</>,
      <>I think security operations are in the middle of their biggest change in a long time. Agents can now take the first look at every alert: read the logs, pull the context, and write down what they saw and why. That is a real shift, and an easy one to get wrong. The part I care about is the design around the agent: what it is allowed to touch, who checks its work, how it gets measured, and how people keep ownership of the decisions that matter.</>,
      <>I came to this from the defensive side, through network security, cloud security, incident response and detection engineering. I still hunt bugs on HackerOne and play CTFs, because it keeps the attacker's view close.</>,
      <>This site is where I work in public. The <Link to="/blog/">blog</Link> has long-form notes on detection as code, agentic triage, threat hunting and the architecture behind them. <Link to="/ideas/">Ideas</Link> is the list of things I want to build next, from an open-source SOC with agentic triage built in to research notebooks on real attack chains. <Link to="/about/">About</Link> has the longer story.</>,
      <>If you are building something similar, I'd like to hear from you.</>,
    ],
  },
  pt: {
    hello: "Oi, eu sou o Victor.",
    role: "Engenheiro de segurança · SOC agêntico",
    body: [
      <>Sou engenheiro de segurança. Construo os sistemas que um time de segurança usa para perceber um ataque e responder a ele: as detecções, os pipelines onde elas rodam e, cada vez mais, os <mark>agentes de IA que investigam o que essas detecções encontram</mark>.</>,
      <>Acho que operações de segurança estão no meio da maior mudança em muito tempo. Agentes agora conseguem dar a primeira olhada em cada alerta: ler os logs, buscar o contexto e escrever o que viram e por quê. É uma mudança real, e fácil de fazer errado. O que me interessa é o desenho em volta do agente: o que ele pode tocar, quem confere o trabalho dele, como ele é medido e como as pessoas continuam donas das decisões que importam.</>,
      <>Cheguei aqui pelo lado defensivo, passando por segurança de redes, segurança em nuvem, resposta a incidentes e engenharia de detecção. Ainda caço bugs no HackerOne e jogo CTFs, porque isso mantém perto a visão de quem ataca.</>,
      <>Este site é onde eu trabalho em público. O <Link to="/pt/blog/">blog</Link> tem textos longos sobre detecção como código, triagem com agentes, threat hunting e a arquitetura por trás disso, escritos primeiro em inglês e alguns traduzidos. <Link to="/pt/ideas/">Ideias</Link> é a lista do que quero construir, de um SOC open source com triagem por agentes até notebooks de pesquisa sobre cadeias de ataque reais. <Link to="/pt/about/">Sobre</Link> tem a história mais longa.</>,
      <>Se você está construindo algo parecido, quero conversar.</>,
    ],
  },
}

const FOCUS = {
  en: [
    { title: "Agentic triage", body: "Agents that investigate every alert, people who own every decision, and the roles that appear between them.", motif: "network" },
    { title: "Detection as code", body: "Detections as software: in git, tested in CI, shipped by merge and measured in production.", motif: "layers" },
    { title: "Threat hunting & research", body: "From a hypothesis to a hunt to a rule that fires next time, with data and notebooks for the noisy parts.", motif: "signal" },
  ],
  pt: [
    { title: "Triagem com agentes", body: "Agentes que investigam cada alerta, pessoas donas de cada decisão, e os papéis que surgem entre eles.", motif: "network" },
    { title: "Detecção como código", body: "Detecções tratadas como software: no git, testadas no CI, publicadas por merge e medidas em produção.", motif: "layers" },
    { title: "Threat hunting e pesquisa", body: "De uma hipótese a uma caçada a uma regra que dispara da próxima vez, com dados e notebooks para as partes ruidosas.", motif: "signal" },
  ],
}

const LINKS = [
  { href: "https://github.com/V1ctorLima", label: "GitHub", Icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/victorlimasec/", label: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://hackerone.com/r31dxtreme", label: "HackerOne", Icon: HackerOneIcon },
  { href: "/rss.xml", label: "RSS", Icon: RssIcon },
]

const IndexPage = ({ data, location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const intro = INTRO[lang]
  // Latest posts in the page's language where a translation exists, otherwise in English.
  const translated = Object.fromEntries(data.translations.nodes.filter(n => n.fields.lang === lang).map(n => [n.frontmatter.slug, n]))
  const posts = data.posts.nodes.map(p => translated[p.frontmatter.slug] || p)
  const ideas = data.ideas.nodes

  return (
    <Layout location={location} wide lang={lang} alternatePath={swapLang("/", lang === "en" ? "pt" : "en")}>
      <section className="home-intro">
        <div className="home-intro__text">
          <h1 className="home-intro__hello"><span className="marker">{intro.hello}</span></h1>
          <div className="home-intro__body">
            {intro.body.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
        <aside className="home-intro__side">
          <StaticImage src="../images/avatar-github.jpg" alt="Victor Lima" placeholder="blurred" layout="fixed" width={120} height={120} className="avatar" />
          <p className="home-intro__name">Victor Lima</p>
          <p className="fn-profile__role">{intro.role}</p>
          <ul className="home-links">
            {LINKS.map(({ href, label, Icon }) => (
              <li key={label}><a href={href}><Icon /> {label}</a></li>
            ))}
          </ul>
          <HackerOneCard />
          <GitHubCard />
        </aside>
      </section>

      <section className="home-section">
        <div className="home-section__head">
          <h2 className="home-section__title">{t(lang, "home.now")}</h2>
        </div>
        <div className="focus-grid">
          {FOCUS[lang].map(item => (
            <div className="focus-card" key={item.title}>
              <div className="focus-card__art">
                <Illustration seed={item.title} motif={item.motif} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="home-columns">
        <section className="home-section">
          <div className="home-section__head">
            <h2 className="home-section__title">{t(lang, "home.latest")}</h2>
            <Link className="text-link" to={localePath(lang, "/blog/")}>{t(lang, "home.archive")}</Link>
          </div>
          {posts.map((post, i) => <PostCard key={post.id} post={post} variant="log" pageLang={lang} index={data.posts.totalCount - i} />)}
        </section>

        <section className="home-section">
          <div className="home-section__head">
            <h2 className="home-section__title">{t(lang, "home.ideas")}</h2>
            <Link className="text-link" to={localePath(lang, "/ideas/")}>{t(lang, "home.allIdeas")}</Link>
          </div>
          <IdeaList ideas={ideas} lang={lang} compact />
        </section>
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title="Victor Lima"
      lang={lang}
      pathname={localePath(lang, "/")}
      alternatePath={swapLang("/", lang === "en" ? "pt" : "en")}
      description={
        lang === "pt"
          ? "Victor Lima, engenheiro de segurança, sobre o SOC agêntico: detecção como código, triagem com agentes, threat hunting e a arquitetura por trás disso."
          : undefined
      }
    />
  )
}

export const pageQuery = graphql`
  query ($lang: String = "en") {
    posts: allMdx(
      sort: { frontmatter: { date: DESC } }
      filter: { fields: { collection: { eq: "blog" }, lang: { eq: "en" } }, frontmatter: { slug: { ne: null } } }
      limit: 5
    ) {
      totalCount
      nodes {
        ...PostCardFields
      }
    }
    translations: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: $lang } }, frontmatter: { slug: { ne: null } } }) {
      nodes {
        ...PostCardFields
      }
    }
    ideas: allMdx(
      sort: [{ frontmatter: { order: ASC } }, { frontmatter: { title: ASC } }]
      filter: { fields: { collection: { eq: "ideas" }, lang: { eq: $lang } }, frontmatter: { slug: { ne: null } } }
    ) {
      nodes {
        ...IdeaFields
      }
    }
  }
`

export default IndexPage
