import * as React from "react"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import { GitHubIcon, HackerOneIcon, LinkedInIcon, MailIcon, RssIcon } from "../components/Icons"
import { localePath, swapLang } from "../i18n"

/*
 * About is the reference page: the facts, the path so far, how this blog is
 * written and how to reach me. The home page is the shorter, opinionated
 * introduction.
 */
const COPY = {
  en: {
    eyebrow: "About",
    title: "About Victor",
    lede: "The longer version: background, what I work on, how this blog is written and how to reach me.",
    facts: [
      ["Role", "Security engineer"],
      ["Focus", "Agentic SOC, detection as code, threat hunting"],
      ["Code", "Mostly Python"],
      ["Clouds", "AWS, GCP, Azure"],
      ["Lives in", "SIEM, EDR and identity logs"],
      ["Off hours", "Bug bounty on HackerOne, CTFs"],
    ],
    pathTitle: "How I got here",
    path: [
      ["Network security", "Where I started: packets, firewalls, and learning what normal traffic looks like."],
      ["Cloud security", "The same questions in AWS, GCP and Azure, with APIs and identities instead of cables."],
      ["Incident response", "Being on the receiving end of alerts, and learning what a good one gives you."],
      ["Detection engineering", "Writing the alerts: rules as code, tests, and measuring what they catch."],
      ["The agentic SOC", "Now: agents that investigate, people who decide, and the system around both."],
    ],
    workTitle: "What I work on",
    work: [
      [<strong>Agentic triage.</strong>, " Pipelines where an LLM agent investigates every alert with read-only tools, hands a structured verdict to the right person, and gets measured against what analysts decide. Including the new roles that appear around it."],
      [<strong>Detection as code.</strong>, " Detections in git, tested in CI, deployed by merge and monitored in production, with enough written intent that both people and agents can use them."],
      [<strong>Threat hunting and research.</strong>, " Turning hypotheses into hunts and hunts into rules, and using data (similarity, baselines, clustering) to separate signal from noise."],
      [<strong>Architecture.</strong>, " How the parts fit: data, context, tools, cost, evaluation and the trade-offs between them."],
    ],
    blogTitle: "How this blog is written",
    blog: (
      <>
        <p>
          This is my notebook for building the agentic SOC well. Posts are written from practice, at the level of patterns and
          architecture: I never name employers or describe internal projects, and anything I measure uses synthetic data with
          the code in the <a href="https://github.com/V1ctorLima/vlima.in">blog's repository</a>.
        </p>
        <p>
          Everything is written in English first. Some posts have a Portuguese version, with the figures redrawn in Portuguese
          too; use the <strong>EN / PT</strong> switch at the top of the page. A good place to start is{" "}
          <Link to="/blog/why-the-agentic-soc/">why I'm writing about the agentic SOC</Link>, and{" "}
          <Link to="/ideas/">Ideas</Link> has what I want to build next.
        </p>
      </>
    ),
    elsewhereTitle: "Elsewhere",
    contactTitle: "Get in touch",
    contact: (
      <p>
        I'm happy to talk with people building similar systems, and open to conversations about roles where this work matters.
        LinkedIn and email are the best ways to reach me.
      </p>
    ),
    colophonTitle: "Colophon",
    colophon: "Built with Gatsby and MDX, served by Nginx in Docker, deployed by merging to main. Figures are drawn in Python, so they can be rebuilt and translated. Type is Inter and IBM Plex Mono.",
  },
  pt: {
    eyebrow: "Sobre",
    title: "Sobre o Victor",
    lede: "A versão longa: trajetória, no que trabalho, como este blog é escrito e como falar comigo.",
    facts: [
      ["Função", "Engenheiro de segurança"],
      ["Foco", "SOC agêntico, detecção como código, threat hunting"],
      ["Código", "Principalmente Python"],
      ["Nuvens", "AWS, GCP, Azure"],
      ["Mora em", "logs de SIEM, EDR e identidade"],
      ["Nas horas vagas", "Bug bounty no HackerOne, CTFs"],
    ],
    pathTitle: "Como cheguei aqui",
    path: [
      ["Segurança de redes", "Onde comecei: pacotes, firewalls, e aprender como é o tráfego normal."],
      ["Segurança em nuvem", "As mesmas perguntas em AWS, GCP e Azure, com APIs e identidades no lugar de cabos."],
      ["Resposta a incidentes", "Estar do lado de quem recebe os alertas, e aprender o que um bom alerta entrega."],
      ["Engenharia de detecção", "Escrever os alertas: regras como código, testes, e medir o que elas pegam."],
      ["O SOC agêntico", "Agora: agentes que investigam, pessoas que decidem, e o sistema em volta dos dois."],
    ],
    workTitle: "No que eu trabalho",
    work: [
      [<strong>Triagem com agentes.</strong>, " Pipelines em que um agente de LLM investiga cada alerta com ferramentas somente leitura, entrega um veredito estruturado para a pessoa certa e é medido contra o que os analistas decidem. Incluindo os papéis novos que surgem em volta dele."],
      [<strong>Detecção como código.</strong>, " Detecções no git, testadas no CI, publicadas por merge e monitoradas em produção, com intenção escrita suficiente para que pessoas e agentes consigam usá-las."],
      [<strong>Threat hunting e pesquisa.</strong>, " Transformar hipóteses em caçadas e caçadas em regras, usando dados (similaridade, baselines, clusterização) para separar sinal de ruído."],
      [<strong>Arquitetura.</strong>, " Como as partes se encaixam: dados, contexto, ferramentas, custo, avaliação e os trade-offs entre eles."],
    ],
    blogTitle: "Como este blog é escrito",
    blog: (
      <>
        <p>
          Este é o meu caderno para construir bem o SOC agêntico. Os textos vêm da prática, no nível de padrões e arquitetura:
          nunca cito empregadores nem descrevo projetos internos, e tudo que eu meço usa dados sintéticos, com o código no{" "}
          <a href="https://github.com/V1ctorLima/vlima.in">repositório do blog</a>.
        </p>
        <p>
          Tudo é escrito primeiro em inglês. Alguns artigos têm versão em português, com as figuras redesenhadas em português
          também; use o seletor <strong>EN / PT</strong> no topo da página. Um bom ponto de partida é{" "}
          <Link to="/pt/blog/why-the-agentic-soc/">por que escrevo sobre o SOC agêntico</Link>, e{" "}
          <Link to="/pt/ideas/">Ideias</Link> tem o que quero construir a seguir.
        </p>
      </>
    ),
    elsewhereTitle: "Em outros lugares",
    contactTitle: "Fale comigo",
    contact: (
      <p>
        Gosto de conversar com quem está construindo sistemas parecidos, e estou aberto a conversas sobre vagas em que esse
        trabalho importa. LinkedIn e e-mail são os melhores caminhos.
      </p>
    ),
    colophonTitle: "Colofão",
    colophon: "Feito com Gatsby e MDX, servido por Nginx em Docker, publicado a cada merge na main. As figuras são desenhadas em Python, então dá para refazê-las e traduzi-las. As fontes são Inter e IBM Plex Mono.",
  },
}

const openMail = e => {
  e.preventDefault()
  window.location.href = "mailto:" + ["me", "vlima.in"].join("@")
}

const ELSEWHERE = [
  { href: "https://github.com/V1ctorLima", label: "GitHub", handle: "V1ctorLima", Icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/victorlimasec/", label: "LinkedIn", handle: "victorlimasec", Icon: LinkedInIcon },
  { href: "https://hackerone.com/r31dxtreme", label: "HackerOne", handle: "r31dxtreme", Icon: HackerOneIcon },
  { href: "/rss.xml", label: "RSS", handle: "rss.xml", Icon: RssIcon },
]

const AboutPage = ({ location, pageContext }) => {
  const lang = pageContext.lang || "en"
  const c = COPY[lang]

  return (
    <Layout location={location} lang={lang} alternatePath={swapLang("/about/", lang === "en" ? "pt" : "en")}>
      <div className="page">
        <header className="about-hero">
          <div>
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="page-hero__title">{c.title}</h1>
            <p className="page-hero__lede">{c.lede}</p>
          </div>
          <StaticImage
            src="../images/avatar-github.jpg"
            alt="Victor Lima"
            placeholder="blurred"
            layout="fixed"
            width={160}
            height={160}
            className="about-hero__photo"
          />
        </header>

        <dl className="about-facts">
          {c.facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>

        <div className="prose">
          <h2>{c.pathTitle}</h2>
          <ol className="about-path">
            {c.path.map(([title, body], i) => (
              <li key={title} className={i === c.path.length - 1 ? "is-now" : undefined}>
                <span className="about-path__title">{title}</span>
                <span className="about-path__body">{body}</span>
              </li>
            ))}
          </ol>

          <h2>{c.workTitle}</h2>
          <ul>
            {c.work.map(([head, body], i) => <li key={i}>{head}{body}</li>)}
          </ul>

          <h2>{c.blogTitle}</h2>
          {c.blog}

          <h2>{c.elsewhereTitle}</h2>
          <ul className="about-links">
            {ELSEWHERE.map(({ href, label, handle, Icon }) => (
              <li key={label}>
                <a href={href}><Icon /><span className="about-links__label">{label}</span><span className="about-links__handle">{handle}</span></a>
              </li>
            ))}
            <li>
              <a href="#contact" onClick={openMail}><MailIcon /><span className="about-links__label">Email</span><span className="about-links__handle obfuscated-email" aria-label="me at vlima dot in">me [at] vlima [dot] in</span></a>
            </li>
          </ul>

          <h2>{c.contactTitle}</h2>
          {c.contact}

          <h2>{c.colophonTitle}</h2>
          <p>{c.colophon}</p>
        </div>
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={COPY[lang].title}
      description={COPY[lang].lede}
      lang={lang}
      pathname={localePath(lang, "/about/")}
      alternatePath={swapLang("/about/", lang === "en" ? "pt" : "en")}
    />
  )
}

export default AboutPage
