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
      ["Also into", "Offensive security, purple teaming"],
      ["Off hours", "Bug bounty on HackerOne, CTFs"],
    ],
    pathTitle: "How I got here",
    path: [
      ["2010–2014", "Network and perimeter security", "Where I started: running firewalls, WAFs, proxies, load balancers and endpoint protection for large enterprise networks, with vulnerability management, pentest programmes and security baselines alongside. A degree in information security at the same time."],
      ["2014–2019", "Offensive security and incident response", "Infrastructure and web application pentests, security architecture reviews and incident response engagements for enterprise clients. Malware analysis and reverse engineering inside investigations, and my first SIEM work: Splunk apps and integrations for detection and monitoring. A postgraduate degree in cyber security on the side."],
      ["2019", "Application and cloud security", "Architecture reviews across cloud and on-prem, web and mobile pentests, DevSecOps practices brought into engineering teams, and monitoring extended across applications, infrastructure and AWS accounts."],
      ["2019–2023", "Detection engineering at scale", "Investigating complex events and turning what I found into data-driven detections, designing use cases from threat modelling and attack simulations, and enriching alerts with DFIR and fraud context. Co-built an event ingestion platform for large-scale analytics, and got detection and response ready for regulatory and audit requirements."],
      ["2023–", "Detection as code and security data", "Leading a detection programme and taking incident response on call. A detection-as-code deployment service, a logging pipeline that standardises collection, enrichment and ingestion into the SIEM, a metrics platform for security KPIs, and Python and ML (Jupyter, pandas) in threat hunting: alert similarity, signal correlation and noise reduction."],
      ["Now", "The agentic SOC", "Building on all of that: agents that investigate, people who decide, and the system around both."],
    ],
    workTitle: "What I work on",
    work: [
      ["Agentic triage.", "Pipelines where an LLM agent investigates every alert with read-only tools, hands a structured verdict to the right person, and gets measured against what analysts decide. Including the new roles that appear around it."],
      ["Detection as code.", "Detections in git, tested in CI, deployed by merge and monitored in production, with enough written intent that both people and agents can use them."],
      ["Threat hunting and research.", "Turning hypotheses into hunts and hunts into rules, and using data (similarity, baselines, clustering) to separate signal from noise."],
      ["Architecture.", "How the parts fit: data, context, tools, cost, evaluation and the trade-offs between them."],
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
          Everything is written in English first and published in Portuguese too, figures included; use the <strong>EN / PT</strong> switch at the top of the page. A good place to start is{" "}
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
    colophon: "Built with Gatsby and MDX, served by Nginx in Docker, deployed by merging to main. Figures are drawn in Python, so they can be rebuilt and translated. Type is IBM Plex Sans and IBM Plex Mono.",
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
      ["Também curto", "Segurança ofensiva, purple team"],
      ["Nas horas vagas", "Bug bounty no HackerOne, CTFs"],
    ],
    pathTitle: "Como cheguei aqui",
    path: [
      ["2010–2014", "Segurança de redes e de perímetro", "Onde comecei: operando firewalls, WAFs, proxies, balanceadores de carga e proteção de endpoint em redes de grandes empresas, junto com gestão de vulnerabilidades, programas de pentest e baselines de segurança. Ao mesmo tempo, a graduação em segurança da informação."],
      ["2014–2019", "Segurança ofensiva e resposta a incidentes", "Pentests de infraestrutura e de aplicações web, revisões de arquitetura de segurança e atendimentos de resposta a incidentes para clientes corporativos. Análise de malware e engenharia reversa dentro das investigações, e meu primeiro trabalho com SIEM: apps e integrações no Splunk para detecção e monitoramento. Em paralelo, uma pós-graduação em segurança cibernética."],
      ["2019", "Segurança de aplicações e em nuvem", "Revisões de arquitetura em nuvem e on-premises, pentests web e mobile, práticas de DevSecOps levadas para os times de engenharia, e monitoramento ampliado para aplicações, infraestrutura e contas AWS."],
      ["2019–2023", "Engenharia de detecção em escala", "Investigar eventos complexos e transformar o que eu achava em detecções orientadas a dados, desenhar casos de uso a partir de modelagem de ameaças e simulações de ataque, e enriquecer alertas com contexto de DFIR e de fraude. Ajudei a construir uma plataforma de ingestão de eventos para análises em larga escala, e preparei detecção e resposta para exigências regulatórias e de auditoria."],
      ["2023–", "Detecção como código e dados de segurança", "Liderando um programa de detecção e no plantão de resposta a incidentes. Um serviço de deploy de detecção como código, um pipeline de logs que padroniza coleta, enriquecimento e ingestão no SIEM, uma plataforma de métricas com os KPIs de segurança, e Python e ML (Jupyter, pandas) no threat hunting: similaridade de alertas, correlação de sinais e redução de ruído."],
      ["Agora", "O SOC agêntico", "Em cima de tudo isso: agentes que investigam, pessoas que decidem, e o sistema em volta dos dois."],
    ],
    workTitle: "No que eu trabalho",
    work: [
      ["Triagem com agentes.", "Pipelines em que um agente de LLM investiga cada alerta com ferramentas somente leitura, entrega um veredito estruturado para a pessoa certa e é medido contra o que os analistas decidem. Incluindo os papéis novos que surgem em volta dele."],
      ["Detecção como código.", "Detecções no git, testadas no CI, publicadas por merge e monitoradas em produção, com intenção escrita suficiente para que pessoas e agentes consigam usá-las."],
      ["Threat hunting e pesquisa.", "Transformar hipóteses em caçadas e caçadas em regras, usando dados (similaridade, baselines, clusterização) para separar sinal de ruído."],
      ["Arquitetura.", "Como as partes se encaixam: dados, contexto, ferramentas, custo, avaliação e os trade-offs entre eles."],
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
          Tudo é escrito primeiro em inglês e publicado também em português, inclusive as figuras; use o seletor <strong>EN / PT</strong> no topo da página. Um bom ponto de partida é{" "}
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
    colophon: "Feito com Gatsby e MDX, servido por Nginx em Docker, publicado a cada merge na main. As figuras são desenhadas em Python, então dá para refazê-las e traduzi-las. As fontes são IBM Plex Sans e IBM Plex Mono.",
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
            {c.path.map(([when, title, body], i) => (
              <li key={title} className={i === c.path.length - 1 ? "is-now" : undefined}>
                <span className="about-path__when">{when}</span>
                <span className="about-path__title">{title}</span>
                <span className="about-path__body">{body}</span>
              </li>
            ))}
          </ol>

          <h2>{c.workTitle}</h2>
          <ul>
            {c.work.map(([head, body]) => <li key={head}><strong>{head}</strong> {body}</li>)}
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
