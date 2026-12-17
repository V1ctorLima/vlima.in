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
    "post.translation": "Ler em português",
    "post.translationLede": "Este artigo também está em português.",
    "post.read": "Read article →",
    "toc.label": "Contents",
    "toc.top": "Back to top ↑",
    "blog.eyebrow": "Blog",
    "blog.title": "Articles & notes",
    "blog.lede": n => `Long-form pieces and working notes on detection, agentic triage, threat hunting and the architecture behind them. ${n} ${n === 1 ? "article" : "articles"} so far.`,
    "blog.empty": "No articles yet. The first one is on its way.",
    "tags.eyebrow": "Topics",
    "tags.title": "Browse by topic",
    "tags.lede": "Every subject I've written about, with the number of articles in each.",
    "tags.count": n => `${n} ${n === 1 ? "article" : "articles"}`,
    "tag.lede": (n, tag) => `${n} ${n === 1 ? "article" : "articles"} tagged with “${tag}”.`,
    "tag.title": tag => `Articles about ${tag}`,
    "privacy.title": "Privacy Policy",
    "privacy.eyebrow": "Privacy",
    "ideas.eyebrow": "Ideas",
    "ideas.title": "Things I want to build",
    "ideas.lede": "A public list of projects and research I want to do, from a rough idea to something shipped. Each one says why it matters, what I would build, and what I don't know yet. If one of them is close to what you are working on, I'd like to hear from you.",
    "ideas.status.idea": "Idea",
    "ideas.status.exploring": "Exploring",
    "ideas.status.building": "Building",
    "ideas.status.shipped": "Shipped",
    "ideas.statusHelp": "Idea: written down. Exploring: reading, prototyping. Building: work in public. Shipped: you can use it.",
    "ideas.area.defense": "Defense",
    "ideas.area.offense": "Offense",
    "ideas.area.purple": "Purple team",
    "ideas.area.research": "Research",
    "ideas.areaLede.defense": "Building the systems that detect and respond.",
    "ideas.areaLede.offense": "The attacker's view, to make the defense honest.",
    "ideas.areaLede.purple": "Attack and defense in one loop: proving that detection works.",
    "ideas.areaLede.research": "Datasets, notebooks and measurements.",
    "ideas.area": "Area",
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
    "post.translation": "Read in English",
    "post.translationLede": "This article was first written in English.",
    "post.read": "Ler artigo →",
    "toc.label": "Conteúdo",
    "toc.top": "Voltar ao topo ↑",
    "blog.eyebrow": "Blog",
    "blog.title": "Artigos e notas",
    "blog.lede": n => `Textos longos e notas de trabalho sobre detecção, triagem com agentes, threat hunting e a arquitetura por trás disso. ${n} ${n === 1 ? "artigo" : "artigos"} até agora.`,
    "blog.empty": "Nenhum artigo ainda. O primeiro está a caminho.",
    "tags.eyebrow": "Tópicos",
    "tags.title": "Navegue por tópico",
    "tags.lede": "Todos os assuntos sobre os quais escrevi, com o número de artigos em cada um.",
    "tags.count": n => `${n} ${n === 1 ? "artigo" : "artigos"}`,
    "tag.lede": (n, tag) => `${n} ${n === 1 ? "artigo marcado" : "artigos marcados"} com “${tag}”.`,
    "tag.title": tag => `Artigos sobre ${tag}`,
    "privacy.title": "Política de privacidade",
    "privacy.eyebrow": "Privacidade",
    "ideas.eyebrow": "Ideias",
    "ideas.title": "Coisas que quero construir",
    "ideas.lede": "Uma lista pública de projetos e pesquisas que quero fazer, da ideia solta até algo pronto. Cada uma diz por que importa, o que eu construiria e o que ainda não sei. Se alguma estiver perto do que você está fazendo, quero conversar.",
    "ideas.status.idea": "Ideia",
    "ideas.status.exploring": "Explorando",
    "ideas.status.building": "Construindo",
    "ideas.status.shipped": "Publicado",
    "ideas.statusHelp": "Ideia: anotada. Explorando: lendo, prototipando. Construindo: trabalho em público. Publicado: dá para usar.",
    "ideas.area.defense": "Defesa",
    "ideas.area.offense": "Ataque",
    "ideas.area.purple": "Purple team",
    "ideas.area.research": "Pesquisa",
    "ideas.areaLede.defense": "Construir os sistemas que detectam e respondem.",
    "ideas.areaLede.offense": "A visão de quem ataca, para manter a defesa honesta.",
    "ideas.areaLede.purple": "Ataque e defesa no mesmo ciclo: provar que a detecção funciona.",
    "ideas.areaLede.research": "Datasets, notebooks e medições.",
    "ideas.area": "Área",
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
