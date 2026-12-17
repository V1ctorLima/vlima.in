// Languages of the site. English is the default and lives at the root;
// Portuguese lives under /pt/. A post or idea is translated by adding an
// index.pt.md next to its index.md, with the same slug.

export const LANGS = ["en", "pt"]
export const DEFAULT_LANG = "en"

export const LOCALES = { en: "en-US", pt: "pt-BR" }
export const LANG_NAMES = { en: "English", pt: "Português" }

// "/blog/x/" in a language: "/blog/x/" or "/pt/blog/x/".
export const localePath = (lang, path = "/") => {
  const clean = path.startsWith("/") ? path : `/${path}`
  return lang && lang !== DEFAULT_LANG ? `/${lang}${clean}` : clean
}

// The same page in the other language: strip or add the /pt prefix.
export const swapLang = (path = "/", to) => {
  const bare = path.replace(/^\/pt(\/|$)/, "/")
  return localePath(to, bare)
}

export const formatDate = (iso, lang = DEFAULT_LANG, style = "long") => {
  if (!iso) return ""
  const opts = style === "short" ? { month: "short", day: "numeric", year: "numeric" } : { month: "long", day: "numeric", year: "numeric" }
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.en, { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`))
}

const STRINGS = {
  en: {
    "nav.home": "Home",
    "nav.blog": "Blog",
    "nav.ideas": "Ideas",
    "nav.about": "About",
    "nav.topics": "Topics",
    "footer.tag": "Notes on building the agentic SOC: detection as code, agentic triage and threat hunting.",
    "footer.privacy": "Privacy",
    "skip": "Skip to content",
    "lang.switch": "Language",
    "post.published": "Published",
    "post.reading": "Reading",
    "post.words": "Words",
    "post.author": "Author",
    "post.min": "min",
    "post.writtenBy": "Written by",
    "post.bio": "Security engineer building the agentic SOC: detection as code, agentic triage and threat hunting. I write here about what works, what breaks and why.",
    "post.more": "More about me →",
    "post.prev": "← Previous",
    "post.next": "Next →",
    "post.moreArticles": "More articles",
    "post.translation": "Também em português",
    "post.translationLede": "Este artigo tem uma versão em português.",
    "post.read": "Read article →",
    "toc.label": "Contents",
    "toc.top": "Back to top ↑",
    "blog.eyebrow": "Blog",
    "blog.title": "Articles & notes",
    "blog.lede": n => `Long-form pieces and working notes on detection, agentic triage, threat hunting and the architecture behind them. ${n} ${n === 1 ? "article" : "articles"} so far.`,
    "blog.empty": "No articles yet. The first one is on its way.",
    "blog.otherLang": "",
    "ideas.eyebrow": "Ideas",
    "ideas.title": "Things I want to build",
    "ideas.lede": "A public list of projects and research I want to do, from a rough idea to something shipped. Each one says why it matters, what I would build, and what I don't know yet. If one of them is close to what you are working on, I'd like to hear from you.",
    "ideas.status.idea": "Idea",
    "ideas.status.exploring": "Exploring",
    "ideas.status.building": "Building",
    "ideas.status.shipped": "Shipped",
    "ideas.statusHelp": "Idea: written down. Exploring: reading, prototyping. Building: work in public. Shipped: you can use it.",
    "ideas.back": "← All ideas",
    "ideas.read": "Read the idea →",
    "ideas.updated": "Updated",
    "ideas.status": "Status",
    "home.latest": "Latest writing",
    "home.archive": "All articles →",
    "home.ideas": "Ideas I'm working through",
    "home.allIdeas": "All ideas →",
    "home.now": "What I'm focused on now",
    "home.elsewhere": "Elsewhere",
  },
  pt: {
    "nav.home": "Início",
    "nav.blog": "Blog",
    "nav.ideas": "Ideias",
    "nav.about": "Sobre",
    "nav.topics": "Tópicos",
    "footer.tag": "Notas sobre construir o SOC agêntico: detecção como código, triagem com agentes e threat hunting.",
    "footer.privacy": "Privacidade",
    "skip": "Pular para o conteúdo",
    "lang.switch": "Idioma",
    "post.published": "Publicado",
    "post.reading": "Leitura",
    "post.words": "Palavras",
    "post.author": "Autor",
    "post.min": "min",
    "post.writtenBy": "Escrito por",
    "post.bio": "Engenheiro de segurança construindo o SOC agêntico: detecção como código, triagem com agentes e threat hunting. Escrevo aqui sobre o que funciona, o que quebra e por quê.",
    "post.more": "Mais sobre mim →",
    "post.prev": "← Anterior",
    "post.next": "Próximo →",
    "post.moreArticles": "Mais artigos",
    "post.translation": "Also in English",
    "post.translationLede": "This article was first written in English.",
    "post.read": "Ler artigo →",
    "toc.label": "Conteúdo",
    "toc.top": "Voltar ao topo ↑",
    "blog.eyebrow": "Blog",
    "blog.title": "Artigos em português",
    "blog.lede": n => `Traduções dos artigos do blog. O original é sempre em inglês; ${n} ${n === 1 ? "artigo já tem" : "artigos já têm"} versão em português.`,
    "blog.empty": "Nenhuma tradução ainda.",
    "blog.otherLang": "Todos os artigos, em inglês →",
    "ideas.eyebrow": "Ideias",
    "ideas.title": "Coisas que quero construir",
    "ideas.lede": "Uma lista pública de projetos e pesquisas que quero fazer, da ideia solta até algo pronto. Cada uma diz por que importa, o que eu construiria e o que ainda não sei. Se alguma estiver perto do que você está fazendo, quero conversar.",
    "ideas.status.idea": "Ideia",
    "ideas.status.exploring": "Explorando",
    "ideas.status.building": "Construindo",
    "ideas.status.shipped": "Publicado",
    "ideas.statusHelp": "Ideia: anotada. Explorando: lendo, prototipando. Construindo: trabalho em público. Publicado: dá para usar.",
    "ideas.back": "← Todas as ideias",
    "ideas.read": "Ler a ideia →",
    "ideas.updated": "Atualizado",
    "ideas.status": "Status",
    "home.latest": "Textos recentes",
    "home.archive": "Todos os artigos →",
    "home.ideas": "Ideias em andamento",
    "home.allIdeas": "Todas as ideias →",
    "home.now": "No que estou focado agora",
    "home.elsewhere": "Em outros lugares",
  },
}

export const t = (lang, key, ...args) => {
  const v = (STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS.en[key] ?? key
  return typeof v === "function" ? v(...args) : v
}
