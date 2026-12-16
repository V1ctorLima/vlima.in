const fs = require("fs")
const path = require("path")

/**
 * @type {import('gatsby').GatsbyNode['createPages']}
 */
exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions

  // Define templates
  const blogPost = require.resolve(`./src/templates/blog-post.js`)
  const pageTemplate = require.resolve(`./src/templates/page.js`)
  const tagTemplate = require.resolve(`./src/templates/tag.js`)

  // Get all markdown blog posts sorted by date
  const blogResult = await graphql(`
    {
      allMdx(
        sort: { frontmatter: { date: ASC } }
        filter: { 
          frontmatter: { slug: { ne: null } }
          internal: { contentFilePath: { regex: "/content/blog/" } }
        }
      ) {
        nodes {
          id
          frontmatter {
            slug
            tags
          }
          internal {
            contentFilePath
          }
        }
      }
    }
  `)

  if (blogResult.errors) {
    reporter.panicOnBuild(
      `There was an error loading your blog posts`,
      blogResult.errors
    )
    return
  }

  const posts = blogResult.data.allMdx.nodes

  // Create blog posts pages
  if (posts.length > 0) {
    posts.forEach((post, index) => {
      const previousPostId = index === 0 ? null : posts[index - 1].id
      const nextPostId = index === posts.length - 1 ? null : posts[index + 1].id

      // Social preview card from scripts/make-social-cards.py, or the site default.
      const card = `/og/${post.frontmatter.slug}.png`
      const ogImage = fs.existsSync(path.join(__dirname, "static", card)) ? card : "/og/default.png"

      createPage({
        path: `/blog/${post.frontmatter.slug}`,
        component: `${blogPost}?__contentFilePath=${post.internal.contentFilePath}`,
        context: {
          id: post.id,
          ogImage,
          previousPostId,
          nextPostId,
        },
      })
    })
  }

  // Get all markdown pages
  const pagesResult = await graphql(`
    {
      allMdx(
        filter: { 
          internal: { contentFilePath: { regex: "/content/pages/" } }
          frontmatter: { slug: { ne: null } }
        }
      ) {
        nodes {
          id
          frontmatter {
            slug
            title
          }
          internal {
            contentFilePath
          }
        }
      }
    }
  `)

  if (pagesResult.errors) {
    reporter.panicOnBuild(
      `There was an error loading your pages`,
      pagesResult.errors
    )
    return
  }

  const pages = pagesResult.data.allMdx.nodes

  // Create pages from markdown
  if (pages.length > 0) {
    pages.forEach(page => {
      createPage({
        path: page.frontmatter.slug,
        component: `${pageTemplate}?__contentFilePath=${page.internal.contentFilePath}`,
        context: {
          id: page.id,
        },
      })
    })
  }

  // Extract tag data from posts
  const tagsResult = await graphql(`
    {
      tagsGroup: allMdx(limit: 2000) {
        group(field: { frontmatter: { tags: SELECT } }) {
          fieldValue
        }
      }
    }
  `)

  if (tagsResult.errors) {
    reporter.panicOnBuild(`There was an error loading tags`, tagsResult.errors)
    return
  }

  // Create tag pages
  const tags = tagsResult.data.tagsGroup.group

  // Make tag pages
  tags.forEach(tag => {
    createPage({
      path: `/tags/${tag.fieldValue.toLowerCase().replace(/\s+/g, '-')}`,
      component: tagTemplate,
      context: {
        tag: tag.fieldValue,
      },
    })
  })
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
      tags: [String]
      illustration: String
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
exports.onPostBuild = ({ reporter }) => {
  const fs = require("fs")
  const path = require("path")
  const sha = (process.env.GIT_SHA || process.env.GITHUB_SHA || "unknown").trim()
  fs.writeFileSync(path.join(__dirname, "public", "version.txt"), `${sha}\n`)
  reporter.info(`version.txt: ${sha}`)
}
