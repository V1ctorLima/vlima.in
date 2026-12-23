import { dirname } from "path"
import { fileURLToPath } from "url"
import remarkGfm from "remark-gfm"

const __dirname = dirname(fileURLToPath(import.meta.url))

// Pass a fenced code block's meta string (```py title="x.py") through to the
// rendered <code> element so the CodeBlock component can read it.
const remarkCodeMeta = () => tree => {
  const walk = node => {
    if (node.type === "code" && node.meta) {
      node.data = node.data || {}
      node.data.hProperties = { ...(node.data.hProperties || {}), metastring: node.meta }
    }
    ;(node.children || []).forEach(walk)
  }
  walk(tree)
}

/**
 * @type {import('gatsby').GatsbyConfig}
 */
const config = {
  siteMetadata: {
    title: `Victor Lima`,
    description: `Victor Lima on the agentic SOC: detection as code, agentic triage, threat hunting and the architecture behind them.`,
    author: `Victor Lima`,
    siteUrl: `https://vlima.in`,
  },
  plugins: [
    `gatsby-plugin-image`,
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/images`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `blog`,
        path: `${__dirname}/content/blog`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `ideas`,
        path: `${__dirname}/content/ideas`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `projects`,
        path: `${__dirname}/content/projects`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `pages`,
        path: `${__dirname}/content/pages`,
      },
    },
    {
      resolve: `gatsby-plugin-mdx`,
      options: {
        extensions: [`.mdx`, `.md`],
        mdxOptions: {
          remarkPlugins: [remarkGfm, remarkCodeMeta],
          rehypePlugins: [],
        },
        gatsbyRemarkPlugins: [
          {
            resolve: `gatsby-remark-autolink-headers`,
            options: {
              icon: false,
              className: `heading-anchor`,
              removeAccents: true,
              elements: [`h1`, `h2`, `h3`],
            },
          },
          {
            resolve: `gatsby-remark-images`,
            options: {
              maxWidth: 800,
              quality: 90,
              linkImagesToOriginal: false,
            },
          },
        ],
      },
    },
    {
      resolve: `gatsby-plugin-feed`,
      options: {
        query: `
          {
            site {
              siteMetadata {
                title
                description
                siteUrl
                site_url: siteUrl
              }
            }
          }
        `,
        feeds: [
          {
            serialize: ({ query: { site, allMdx } }) => {
              return allMdx.nodes.map(node => {
                return Object.assign({}, node.frontmatter, {
                  description: node.frontmatter.description || node.excerpt,
                  date: node.frontmatter.date,
                  url: site.siteMetadata.siteUrl + '/blog/' + node.frontmatter.slug + '/',
                  guid: site.siteMetadata.siteUrl + '/blog/' + node.frontmatter.slug,
                  custom_elements: [{ "content:encoded": node.body }],
                })
              })
            },
            query: `
              {
                allMdx(
                  filter: {
                    fields: { collection: { eq: "blog" }, lang: { eq: "en" } }
                    frontmatter: { title: { ne: null }, slug: { ne: null } }
                  }
                  sort: { frontmatter: { date: DESC } }
                ) {
                  nodes {
                    excerpt
                    body
                    frontmatter {
                      title
                      date
                      description
                      slug
                    }
                  }
                }
              }
            `,
            output: "/rss.xml",
            title: "Victor Lima's Blog RSS Feed",
            match: "^/blog/",
          },
        ],
      },
    },
  ],
}

export default config
