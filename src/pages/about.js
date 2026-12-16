import * as React from "react"
import { StaticImage } from "gatsby-plugin-image"

import Layout from "../components/Layout"
import Seo from "../components/Seo"

const AboutPage = ({ location }) => {
  return (
    <Layout location={location}>
      <div className="page">
        <header className="about-hero">
          <div>
            <p className="eyebrow">About</p>
            <h1 className="page-hero__title">I'm Victor</h1>
            <p className="page-hero__lede">
              Security engineer building the agentic SOC, where agents do the first look and people make the call.
            </p>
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
        
        <div className="prose">
          <p>
            I'm <strong>Victor Lima</strong>, a security engineer. I design and build the systems a security team uses to
            notice an attack and respond to it: the detections, the pipelines they run on and, more and more, the agents
            that investigate what they find.
          </p>

          <h2>What I work on</h2>

          <ul>
            <li>
              <strong>Agentic triage.</strong> Pipelines where an LLM agent investigates every alert with read-only tools,
              hands a structured verdict to the right person, and gets measured against what analysts decide. Including
              the new roles that appear around it.
            </li>
            <li>
              <strong>Detection as code.</strong> Detections in git, tested in CI, deployed by merge and monitored in
              production, with enough written intent that both people and agents can use them.
            </li>
            <li>
              <strong>Threat hunting and detection.</strong> Turning hypotheses into hunts and hunts into rules, and using
              data techniques (similarity, baselines, clustering) to separate signal from noise.
            </li>
            <li>
              <strong>Architecture.</strong> How the parts fit: data, context, tools, cost, evaluation and the trade-offs
              between them.
            </li>
          </ul>

          <h2>Background</h2>

          <p>
            I started in network security and moved through cloud security, incident response and detection engineering,
            always on the defensive side. I write mostly Python, work across AWS, GCP and Azure, and spend a lot of time in
            SIEM, EDR and identity logs. Outside work I hunt bugs on HackerOne and play CTFs, which keeps the attacker's
            view close.
          </p>

          <h2>About this blog</h2>

          <p>
            This is my notebook for building the agentic SOC well. Posts are written from practice, at the level of
            patterns and architecture: I never name employers or describe internal projects, and anything I measure uses
            synthetic data with the code in the{" "}
            <a href="https://github.com/V1ctorLima/vlima.in">blog's repository</a>. A good place to start is{" "}
            <a href="/blog/why-the-agentic-soc/">why I'm writing about the agentic SOC</a>.
          </p>

          <h2>Get in touch</h2>

          <p>
            I'm happy to talk with people building similar systems, and open to conversations about roles where this work
            matters. The best places to reach me are <a href="https://www.linkedin.com/in/victorlimasec/">LinkedIn</a>,{" "}
            <a href="https://github.com/V1ctorLima">GitHub</a> and email at{" "}
            <span className="obfuscated-email" aria-label="me at vlima dot in">me [at] vlima [dot] in</span>.
          </p>
        </div>
      </div>
    </Layout>
  )
}

export const Head = () => <Seo title="About Me" />

export default AboutPage 