// The supply chain atlas page: labels and helpers around src/data/atlas.json, which is
// written by scripts/export_site.py in the atlas repository. Never edit the JSON by hand.
import { L } from "./maps.js"

// The logs a reader can say they keep, in the order the page lists them.
export const SOURCES = [
  { id: "endpoint", title: L("Endpoint events", "Eventos de endpoint"), note: L("Processes and files on workstations, servers and build runners", "Processos e arquivos em estações, servidores e runners de build") },
  { id: "network", title: L("Network and DNS", "Rede e DNS"), note: L("DNS, proxy and egress logs", "Logs de DNS, proxy e tráfego de saída") },
  { id: "dependency", title: L("Dependency inventory", "Inventário de dependências"), note: L("Lockfiles, SBOMs, extension and image lists", "Lockfiles, SBOMs, listas de extensões e imagens") },
  { id: "registry", title: L("Package registry", "Registro de pacotes"), note: L("Release dates, provenance and contents of the packages", "Datas, proveniência e conteúdo dos pacotes") },
  { id: "repo-audit", title: L("Repository audit log", "Auditoria do repositório"), note: L("Commits, tags, workflows and new repositories", "Commits, tags, workflows e repositórios novos") },
  { id: "ci-logs", title: L("CI logs", "Logs de CI"), note: L("Output, triggers and resolved actions of each job", "Saída, gatilhos e actions resolvidas de cada job") },
  { id: "identity", title: L("Sign-in and mail", "Login e e-mail"), note: L("Identity provider and mail gateway logs", "Logs do provedor de identidade e do e-mail") },
  { id: "cloud-audit", title: L("Cloud audit log", "Auditoria de nuvem"), note: L("API calls in the cloud account", "Chamadas de API na conta de nuvem") },
  { id: "browser", title: L("Browser reports", "Relatórios do navegador"), note: L("Content Security Policy reports from visitors", "Relatórios de Content Security Policy dos visitantes") },
]
// What most teams already keep, so the page opens on a familiar place.
export const DEFAULT_SOURCES = ["endpoint", "network"]

export const ROLES = [
  { id: "consumer", title: L("I use the software", "Eu uso o software") },
  { id: "publisher", title: L("I publish the software", "Eu publico o software") },
]
export const DEFAULT_ROLE = "consumer"

export const OTHER_SOURCE = L("Another record", "Outro registro")
export const sourceTitle = id => SOURCES.find(s => s.id === id)?.title || OTHER_SOURCE

export const TACTICS = {
  "resource-development": L("Resource development", "Preparação"),
  "initial-access": L("Initial access", "Acesso inicial"),
  execution: L("Execution", "Execução"),
  persistence: L("Persistence", "Persistência"),
  "defense-evasion": L("Defense evasion", "Evasão de defesas"),
  "credential-access": L("Credential access", "Acesso a credenciais"),
  discovery: L("Discovery", "Descoberta"),
  "lateral-movement": L("Lateral movement", "Movimento lateral"),
  collection: L("Collection", "Coleta"),
  "command-and-control": L("Command and control", "Comando e controle"),
  exfiltration: L("Exfiltration", "Exfiltração"),
  impact: L("Impact", "Impacto"),
}

export const ENTRIES = {
  "stolen-credential": L("Stolen credential", "Credencial roubada"),
  "ci-workflow-injection": L("Weak CI workflow", "Workflow de CI frágil"),
  "maintainer-phishing": L("Maintainer tricked", "Mantenedor enganado"),
  "worm-propagation": L("Spread by a worm", "Espalhado por worm"),
  "update-mechanism": L("Update mechanism", "Mecanismo de atualização"),
  "malicious-maintainer": L("Malicious maintainer", "Mantenedor malicioso"),
  "ownership-transfer": L("Change of owner", "Troca de dono"),
  unknown: L("Not known", "Desconhecida"),
}

export const ECOSYSTEMS = {
  npm: "npm",
  pypi: "PyPI",
  packagist: "Packagist",
  "github-actions": "GitHub Actions",
  "docker-hub": "Docker Hub",
  "ide-extension": L("Editor extensions", "Extensões de editor"),
  "browser-extension": L("Browser extensions", "Extensões de navegador"),
  "os-distribution": L("Linux distributions", "Distribuições Linux"),
  "vendor-software": L("Vendor software", "Software de fornecedor"),
  cdn: "CDN",
  "source-hosting": L("Source hosting", "Hospedagem de código"),
}

// The name without the CVE, for the list.
export const shortName = name => name.replace(/\s*\(CVE-[\d-]+\)/, "")

export const isSeen = (step, sources, role) =>
  Boolean(step.signal && step.signal.seenBy === role && sources.includes(step.signal.source))

// Index of the first step the chosen logs would show, or -1.
export const firstTrace = (incident, sources, role) => incident.steps.findIndex(s => isSeen(s, sources, role))

export const coverage = (incidents, sources, role) => incidents.filter(i => firstTrace(i, sources, role) >= 0).length

// The log that would add most attacks to the ones already visible, or null when none adds any.
export function nextBest(incidents, sources, role) {
  const now = coverage(incidents, sources, role)
  const gains = SOURCES.filter(s => !sources.includes(s.id)).map(s => ({ id: s.id, gain: coverage(incidents, [...sources, s.id], role) - now }))
  const best = gains.reduce((a, b) => (b.gain > a.gain ? b : a), { gain: 0 })
  return best.gain > 0 ? best : null
}

// Minutes the attack was live, only when both ends are known to the minute.
export function liveMinutes({ first_malicious: from, contained: to } = {}) {
  if (!from?.includes("T") || !to?.includes("T")) return null
  return Math.round((Date.parse(to) - Date.parse(from)) / 60000)
}

export function duration(minutes, lang) {
  const [d, h, m] = [Math.floor(minutes / 1440), Math.floor((minutes % 1440) / 60), minutes % 60]
  if (d) return `${d} ${lang === "pt" ? (d === 1 ? "dia" : "dias") : d === 1 ? "day" : "days"}${h ? ` ${h} h` : ""}`
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ")
}

// A date as precise as the record has it: 2026-03, 2026-03-31 or 2026-03-31T00:21Z.
export function stamp(value, lang) {
  const [date, time] = value.split("T")
  const [y, m, d] = date.split("-").map(Number)
  const options = { year: "numeric", month: "short", timeZone: "UTC", ...(d && { day: "numeric" }) }
  const text = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", options).format(Date.UTC(y, m - 1, d || 1))
  return time ? `${text}, ${time.slice(0, 5)} UTC` : text
}

export const startOf = incident => {
  const t = incident.timeline
  return t.first_malicious || t.detected || t.first_access || String(incident.year)
}

export const techniqueUrl = id => `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`

// Deep links: #<incident> or #<incident>/<step>, steps counted from 1.
export const hashFor = (id, step) => `#${id}${step ? `/${step + 1}` : ""}`
export function parseHash(hash, incidents) {
  const [id, n] = decodeURIComponent((hash || "").replace(/^#/, "")).split("/")
  const incident = incidents.find(i => i.id === id)
  if (!incident) return null
  const step = Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), incident.steps.length - 1)
  return { id, step }
}
