import * as React from "react"
import { Link } from "gatsby"

import Layout from "../components/Layout"
import Seo from "../components/Seo"

const NotFoundPage = ({ location }) => (
  <Layout location={location} title="Page not found">
    <div className="page">
      <header className="page-hero">
        <p className="eyebrow">Error 404</p>
        <h1 className="page-hero__title">This page is not in the notebook</h1>
        <p className="page-hero__lede">
          The link may be old, or the post may have moved. Try the full archive or the topics.
        </p>
        <p>
          <Link to="/blog/">All writing →</Link>
          {"  ·  "}
          <Link to="/tags/">Topics →</Link>
          {"  ·  "}
          <Link to="/">Home →</Link>
        </p>
        <p className="page-hero__lede" lang="pt-BR">
          Esta página não está no caderno. O link pode ser antigo, ou o artigo mudou de lugar.
        </p>
        <p lang="pt-BR">
          <Link to="/pt/blog/">Todos os artigos →</Link>
          {"  ·  "}
          <Link to="/pt/tags/">Tópicos →</Link>
          {"  ·  "}
          <Link to="/pt/">Início →</Link>
        </p>
      </header>
    </div>
  </Layout>
)

export default NotFoundPage

export const Head = () => <Seo title="Page not found" />
