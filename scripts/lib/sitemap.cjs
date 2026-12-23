// Sitemap for search engines, built from the pages in public/. Each page names
// its version in the other language, so Google shows the right one.

// Gatsby's own 404 pages are built as directories too; they are not content.
const SKIP = /^\/(dev-404-page|404)\//

/**
 * @param {string[]} paths page paths, e.g. ["/", "/blog/", "/pt/blog/"]
 * @param {string} siteUrl e.g. "https://vlima.in"
 * @returns {string} sitemap XML
 */
const buildSitemap = (paths, siteUrl) => {
  const listed = [...new Set(paths)].filter(p => !SKIP.test(p)).sort()
  const known = new Set(listed)
  const entry = p => {
    const en = p.startsWith("/pt/") ? p.slice(3) : p
    const pt = `/pt${en}`
    const alternates =
      known.has(en) && known.has(pt)
        ? [["en", en], ["pt-BR", pt], ["x-default", en]]
            .map(([lang, to]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${encodeURI(siteUrl + to)}"/>`)
            .join("")
        : ""
    return `  <url>\n    <loc>${encodeURI(siteUrl + p)}</loc>${alternates}\n  </url>`
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${listed.map(entry).join("\n")}
</urlset>
`
}

module.exports = { buildSitemap }
