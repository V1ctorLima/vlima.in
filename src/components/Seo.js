import React from "react"
import { useStaticQuery, graphql } from "gatsby"

const Seo = ({ description, title, type = "website", image, pathname, lang = "en", alternatePath, children }) => {
  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            title
            description
            author
            siteUrl
          }
        }
      }
    `
  )

  const metaDescription = description || site.siteMetadata.description
  const defaultTitle = site.siteMetadata?.title
  const siteUrl = (site.siteMetadata?.siteUrl || "").replace(/\/$/, "")
  // Social preview card, made by scripts/make-social-cards.py.
  const imageUrl = `${siteUrl}${image || "/og/default.png"}`
  const pageUrl = pathname ? `${siteUrl}${pathname}` : null
  const altLang = lang === "pt" ? "en" : "pt"
  const locale = { en: "en_US", pt: "pt_BR" }

  return (
    <>
      <html lang={lang === "pt" ? "pt-BR" : "en"} />
      <title>{defaultTitle && title !== defaultTitle ? `${title} | ${defaultTitle}` : title}</title>
      <meta name="description" content={metaDescription} />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      <meta name="theme-color" content="#f7f4ec" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={defaultTitle} />
      {pageUrl && <meta property="og:url" content={pageUrl} />}
      {pageUrl && <link rel="canonical" href={pageUrl} />}
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:creator" content={site.siteMetadata?.author || ``} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={metaDescription} />
      <meta property="og:locale" content={locale[lang]} />
      {alternatePath && <meta property="og:locale:alternate" content={locale[altLang]} />}
      {pageUrl && alternatePath && <link rel="alternate" hrefLang={lang === "pt" ? "pt-BR" : "en"} href={pageUrl} />}
      {alternatePath && <link rel="alternate" hrefLang={altLang === "pt" ? "pt-BR" : "en"} href={`${siteUrl}${alternatePath}`} />}
      {children}
    </>
  )
}

export default Seo
