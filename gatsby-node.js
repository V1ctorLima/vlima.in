const fs = require("fs")
const path = require("path")
const { buildSitemap } = require("./scripts/lib/sitemap.cjs")

// Language of a Markdown file: index.pt.md is Portuguese, anything else English.
// English pages live at the root and Portuguese ones under /pt/ (see src/i18n.js).
const langOf = file => (/\.pt\.mdx?$/.test(file || "") ? "pt" : "en")
const localePath = (lang, p) => (lang === "en" ? p : `/${lang}${p}`)
const collectionOf = file => {
  const m = (file || "").match(/\/content\/(blog|ideas|projects|pages)\//)
  return m ? m[1] : null
}

/**
 * @type {import('gatsby').GatsbyNode['onCreateNode']}
 */
exports.onCreateNode = ({ node, actions }) => {
  if (node.internal.type !== "Mdx") return
  const file = node.internal.contentFilePath
  actions.createNodeField({ node, name: "lang", value: langOf(file) })
  actions.createNodeField({ node, name: "collection", value: collectionOf(file) })
}

/**
 * @type {import('gatsby').GatsbyNode['createPages']}
 */
exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions

  const blogPost = require.resolve(`./src/templates/blog-post.js`)
  const ideaTemplate = require.resolve(`./src/templates/idea.js`)
  const projectTemplate = require.resolve(`./src/templates/project.js`)
  const pageTemplate = require.resolve(`./src/templates/page.js`)
  const tagTemplate = require.resolve(`./src/templates/tag.js`)

  const result = await graphql(`
    {
      posts: allMdx(
        sort: { frontmatter: { date: ASC } }
        filter: { frontmatter: { slug: { ne: null } }, fields: { collection: { eq: "blog" } } }
      ) {
        nodes {
          id
          fields { lang }
          frontmatter { slug }
          internal { contentFilePath }
        }
      }
      ideas: allMdx(filter: { frontmatter: { slug: { ne: null } }, fields: { collection: { eq: "ideas" } } }) {
        nodes {
          id
          fields { lang }
          frontmatter { slug }
          internal { contentFilePath }
        }
      }
      projects: allMdx(filter: { frontmatter: { slug: { ne: null } }, fields: { collection: { eq: "projects" } } }) {
        nodes {
          id
          fields { lang }
          frontmatter { slug posts ideas }
          internal { contentFilePath }
        }
      }
      pages: allMdx(filter: { frontmatter: { slug: { ne: null } }, fields: { collection: { eq: "pages" } } }) {
        nodes {
          id
          frontmatter { slug }
          internal { contentFilePath }
        }
      }
      tagsEn: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: "en" } } }) {
        group(field: { frontmatter: { tags: SELECT } }) {
          fieldValue
        }
      }
      tagsPt: allMdx(filter: { fields: { collection: { eq: "blog" }, lang: { eq: "pt" } } }) {
        group(field: { frontmatter: { tags: SELECT } }) {
          fieldValue
        }
      }
    }
  `)

  if (result.errors) {
    reporter.panicOnBuild(`There was an error loading the content`, result.errors)
    return
  }

  const { posts, ideas, projects, pages, tagsEn, tagsPt } = result.data
  const has = (nodes, lang, slug) => nodes.some(n => n.fields.lang === lang && n.frontmatter.slug === slug)
  const other = lang => (lang === "en" ? "pt" : "en")

  // Posts: one page per language; previous/next stay within the language.
  for (const lang of ["en", "pt"]) {
    const list = posts.nodes.filter(p => p.fields.lang === lang)
    list.forEach((post, index) => {
      const slug = post.frontmatter.slug
      if (lang === "pt" && !has(posts.nodes, "en", slug)) {
        reporter.panicOnBuild(`${post.internal.contentFilePath}: a translation needs an English index.md with the same slug`)
      }
      // Social preview card from scripts/make-social-cards.py, or the site default.
      const card = `/og/${slug}.png`
      const ogImage = fs.existsSync(path.join(__dirname, "static", card)) ? card : "/og/default.png"
      const alt = other(lang)
      createPage({
        path: localePath(lang, `/blog/${slug}/`),
        component: `${blogPost}?__contentFilePath=${post.internal.contentFilePath}`,
        context: {
          id: post.id,
          slug,
          lang,
          ogImage,
          alternatePath: has(posts.nodes, alt, slug) ? localePath(alt, `/blog/${slug}/`) : null,
          previousPostId: index === 0 ? null : list[index - 1].id,
          nextPostId: index === list.length - 1 ? null : list[index + 1].id,
        },
      })
    })
  }

  // Ideas: /ideas/<slug>/ and, when translated, /pt/ideas/<slug>/.
  for (const idea of ideas.nodes) {
    const { lang } = idea.fields
    const slug = idea.frontmatter.slug
    const alt = other(lang)
    createPage({
      path: localePath(lang, `/ideas/${slug}/`),
      component: `${ideaTemplate}?__contentFilePath=${idea.internal.contentFilePath}`,
      context: {
        id: idea.id,
        slug,
        lang,
        alternatePath: has(ideas.nodes, alt, slug) ? localePath(alt, `/ideas/${slug}/`) : null,
      },
    })
  }

  // Projects: /projects/<slug>/ and /pt/projects/<slug>/, with the posts and ideas they link to.
  for (const project of projects.nodes) {
    const { lang } = project.fields
    const { slug } = project.frontmatter
    const alt = other(lang)
    for (const s of project.frontmatter.posts || []) {
      if (!has(posts.nodes, lang, s)) reporter.panicOnBuild(`${project.internal.contentFilePath}: links to post "${s}", which has no ${lang} version`)
    }
    for (const s of project.frontmatter.ideas || []) {
      if (!has(ideas.nodes, lang, s)) reporter.panicOnBuild(`${project.internal.contentFilePath}: links to idea "${s}", which has no ${lang} version`)
    }
    createPage({
      path: localePath(lang, `/projects/${slug}/`),
      component: `${projectTemplate}?__contentFilePath=${project.internal.contentFilePath}`,
      context: {
        id: project.id,
        lang,
        posts: project.frontmatter.posts || [],
        ideas: project.frontmatter.ideas || [],
        alternatePath: has(projects.nodes, alt, slug) ? localePath(alt, `/projects/${slug}/`) : null,
      },
    })
  }

  // Portuguese versions of the section pages. The English ones come from src/pages.
  for (const [p, file] of [["/", "index"], ["/blog/", "blog"], ["/about/", "about"], ["/ideas/", "ideas"], ["/projects/", "projects"], ["/tags/", "tags"], ["/privacy/", "privacy"], ["/log-pipeline/", "log-pipeline"], ["/supply-chain-atlas/", "supply-chain-atlas"]]) {
    createPage({
      path: localePath("pt", p),
      component: require.resolve(`./src/pages/${file}.js`),
      context: { lang: "pt" },
    })
  }

  // Pages from content/pages.
  for (const page of pages.nodes) {
    createPage({
      path: page.frontmatter.slug,
      component: `${pageTemplate}?__contentFilePath=${page.internal.contentFilePath}`,
      context: { id: page.id },
    })
  }

  // Tag pages, per language.
  for (const [lang, group] of [["en", tagsEn.group], ["pt", tagsPt.group]]) {
    for (const tag of group) {
      createPage({
        path: localePath(lang, `/tags/${tag.fieldValue.toLowerCase().replace(/\s+/g, "-")}/`),
        component: tagTemplate,
        context: { tag: tag.fieldValue, lang },
      })
    }
  }
}

/**
 * @type {import('gatsby').GatsbyNode['createSchemaCustomization']}
 */
exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions

  // Define the MdxFrontmatter type with optional fields
  createTypes(`
    type MdxFrontmatter {
      title: String
      date: Date @dateformat
      description: String
      slug: String
      featuredImage: File @fileByRelativePath
      cover: File @fileByRelativePath
      coverAlt: String
      highlight: String
      screenshot: File @fileByRelativePath
      screenshotAlt: String
      tags: [String]
      illustration: String
      status: String
      area: String
      kind: String
      repo: String
      repoPrivate: Boolean
      demo: String
      demoLabel: String
      posts: [String]
      ideas: [String]
      updated: Date @dateformat
      order: Int
    }

    type MdxFields {
      lang: String
      collection: String
    }

    type Mdx implements Node {
      fields: MdxFields
    }

    type GitHubProfile implements Node {
      username: String
      url: String
      created_at: Date
      followers: Int
      following: Int
      public_repos: Int
      public_gists: Int
      stars: Int
      fetched_at: Date
      live: Boolean
    }
  `)
} 

/**
 * HackerOne profile numbers for the home page.
 * Pulled from the public profile at build time; when HackerOne cannot be
 * reached the committed snapshot in src/data/hackerone.json is used, so a
 * HackerOne outage never breaks a build or a deploy.
 *
 * @type {import('gatsby').GatsbyNode['sourceNodes']}
 */
const HACKERONE_USER = "r31dxtreme"
const HACKERONE_FIELDS = ["reputation", "rank", "signal", "impact", "signal_percentile", "impact_percentile", "report_count", "target_count"]

exports.sourceNodes = async args => {
  await sourceHackerOne(args)
  await sourceGitHub(args)
}

const sourceHackerOne = async ({ actions, createNodeId, createContentDigest, reporter }) => {
  const snapshot = require("./src/data/hackerone.json")
  let profile = { ...snapshot, live: false }

  if (process.env.HACKERONE_OFFLINE !== "1") {
    try {
      const res = await fetch(`https://hackerone.com/${HACKERONE_USER}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const bad = HACKERONE_FIELDS.filter(k => typeof data[k] !== "number")
      if (bad.length) throw new Error(`unexpected response (missing ${bad.join(", ")})`)
      profile = {
        ...snapshot,
        ...Object.fromEntries(HACKERONE_FIELDS.map(k => [k, data[k]])),
        verified: Boolean(data.verified),
        cleared: Boolean(data.cleared),
        created_at: data.created_at || snapshot.created_at,
        fetched_at: new Date().toISOString(),
        live: true,
      }
      reporter.info(`HackerOne: reputation ${profile.reputation}, rank ${profile.rank} (live)`)
    } catch (err) {
      reporter.warn(`HackerOne: using the snapshot from ${snapshot.fetched_at} (${err.message})`)
    }
  }

  actions.createNode({
    username: HACKERONE_USER,
    url: `https://hackerone.com/${HACKERONE_USER}`,
    ...profile,
    id: createNodeId(`hackerone-${HACKERONE_USER}`),
    internal: { type: "HackerOneProfile", contentDigest: createContentDigest(profile) },
  })
}

/*
 * GitHub profile numbers (followers, public repositories, stars on owned
 * repositories) from the public REST API, with src/data/github.json as the
 * fallback. GITHUB_OFFLINE=1 skips the fetch. Unauthenticated calls are
 * enough: a build makes two of them.
 */
const GITHUB_USER = "V1ctorLima"

const sourceGitHub = async ({ actions, createNodeId, createContentDigest, reporter }) => {
  const snapshot = require("./src/data/github.json")
  let profile = { ...snapshot, live: false }

  if (process.env.GITHUB_OFFLINE !== "1") {
    try {
      const get = async path => {
        const res = await fetch(`https://api.github.com${path}`, {
          headers: { Accept: "application/vnd.github+json", "User-Agent": "vlima.in-build" },
          signal: AbortSignal.timeout(8000),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`)
        return res.json()
      }
      const user = await get(`/users/${GITHUB_USER}`)
      if (typeof user.followers !== "number" || typeof user.public_repos !== "number") {
        throw new Error("unexpected response")
      }
      const repos = await get(`/users/${GITHUB_USER}/repos?per_page=100&type=owner`)
      const stars = Array.isArray(repos)
        ? repos.filter(r => !r.fork).reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
        : null
      profile = {
        ...snapshot,
        created_at: user.created_at || snapshot.created_at,
        followers: user.followers,
        following: user.following,
        public_repos: user.public_repos,
        public_gists: user.public_gists,
        stars,
        fetched_at: new Date().toISOString(),
        live: true,
      }
      reporter.info(
        `GitHub (live): ${JSON.stringify({ created_at: profile.created_at, followers: profile.followers, following: profile.following, public_repos: profile.public_repos, public_gists: profile.public_gists, stars: profile.stars })}`
      )
    } catch (err) {
      reporter.warn(`GitHub: using the snapshot from ${snapshot.fetched_at || "never"} (${err.message})`)
    }
  }

  actions.createNode({
    username: GITHUB_USER,
    url: `https://github.com/${GITHUB_USER}`,
    ...profile,
    id: createNodeId(`github-${GITHUB_USER}`),
    internal: { type: "GitHubProfile", contentDigest: createContentDigest(profile) },
  })
}


/**
 * Writes /version.txt with the commit that was built, so CI can check that
 * the site answering on vlima.in is the one it just deployed.
 *
 * @type {import('gatsby').GatsbyNode['onPostBuild']}
 */
exports.onPostBuild = async ({ reporter }) => {
  const fs = require("fs")
  const path = require("path")
  const sha = (process.env.GIT_SHA || process.env.GITHUB_SHA || "unknown").trim()
  fs.writeFileSync(path.join(__dirname, "public", "version.txt"), `${sha}\n`)
  reporter.info(`version.txt: ${sha}`)

  // React's streaming server render can insert a NUL byte next to a multi-byte
  // character that falls on a chunk boundary (seen on Portuguese pages). It is
  // never part of the content, so strip it from every built page.
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  let fixed = 0
  for (const file of walk(path.join(__dirname, "public")).filter(f => f.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8")
    if (html.includes("\u0000")) {
      fs.writeFileSync(file, html.replaceAll("\u0000", ""))
      fixed++
    }
  }
  if (fixed) reporter.info(`removed stray NUL bytes from ${fixed} page(s)`)

  // sitemap.xml, which static/robots.txt points search engines to.
  const publicDir = path.join(__dirname, "public")
  const paths = walk(publicDir)
    .filter(f => path.basename(f) === "index.html")
    .map(f => `/${path.relative(publicDir, f).split(path.sep).join("/").replace(/index\.html$/, "")}`)
  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), buildSitemap(paths, "https://vlima.in"))
  reporter.info(`sitemap.xml: ${paths.length} page(s) found`)

  // A Markdown copy of each post, and llms.txt, for AI agents.
  const { writePostMarkdown } = await import("./scripts/lib/post-markdown.mjs")
  const copies = writePostMarkdown({ contentDir: path.join(__dirname, "content", "blog"), publicDir, siteUrl: "https://vlima.in" })
  reporter.info(`Markdown copies: ${copies} post(s)`)
}
