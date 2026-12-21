// All the maps of the process, and lookups across them: which map a box or a stage
// belongs to. The page shows one map at a time and zooms between them.
import { INGESTION, MAPS, REFS as INGESTION_REFS } from "./log-pipeline.js"
import { DETECTION } from "./detection-map.js"
import { QUEUE } from "./queue-map.js"
import { STREAM } from "./stream-map.js"
import { TRIAGE } from "./triage-map.js"
import { RESPONSE } from "./response-map.js"

// In the order of MAPS: the ingestion map, the two maps inside it, then detection, triage and response.
export const MAP_LIST = [INGESTION, QUEUE, STREAM, DETECTION, TRIAGE, RESPONSE]
export const mapById = id => MAP_LIST.find(m => m.id === id)
export { MAPS }
export const DEFAULT_MAP = MAP_LIST[0].id

// Every reference any map cites, by key.
export const ALL_REFS = { ...INGESTION_REFS, ...QUEUE.REFS, ...STREAM.REFS, ...DETECTION.REFS, ...TRIAGE.REFS, ...RESPONSE.REFS }

// The map a box is on, and the box: ids are unique across maps.
export function findNode(id) {
  for (const map of MAP_LIST) {
    const node = map.nodeById(id)
    if (node) return { map, node }
  }
  return null
}

// The address keeps what you are looking at: #stage-etl for a stage, #etl-enrich for a box,
// #map-detection for another map's overview and #map-detection/stage-d-hunt for one of its stages.
export function parseHash(raw) {
  const h = decodeURIComponent(raw.replace(/^#/, ""))
  let map = mapById(DEFAULT_MAP)
  let rest = h
  const m = /^map-([a-z]+)(?:\/(.*))?$/.exec(h)
  if (m && mapById(m[1])) {
    map = mapById(m[1])
    rest = m[2] || ""
  }
  if (rest.startsWith("stage-") && map.STOPS.includes(rest.slice(6))) return { map: map.id, stop: rest.slice(6), pinned: null }
  const found = rest && findNode(rest)
  if (found) return { map: found.map.id, stop: found.map.stageOf(found.node), pinned: found.node.id }
  return { map: map.id, stop: "overview", pinned: null }
}
export function hashFor(mapId, stop, pinned) {
  if (pinned) return pinned
  const prefix = mapId === DEFAULT_MAP ? "" : `map-${mapId}`
  if (stop === "overview") return prefix
  return prefix ? `${prefix}/stage-${stop}` : `stage-${stop}`
}
const L = (en, pt) => ({ en, pt })

// The target: what a mature security operation looks like across the maps. Nobody
// gets all of it; it is the direction every change should move in.
export const TARGET = L(
  ["Every log source is known, owned, under a contract and watched for silence.",
    "Every event is normalized to one schema and searchable within minutes.",
    "Raw data is kept immutable, so anything after it can be replayed.",
    "Every rule lives in Git: reviewed, tested against real attack data, documented and owned.",
    "Coverage is measured against ATT&CK, counting only rules that pass their tests.",
    "Weak signals add up to risk per user and host; only what needs a person reaches one.",
    "Every alert carries its evidence, its context and its runbook.",
    "Every hunt ends in a rule, a dashboard or a documented gap.",
    "Every false positive goes back to the rule's owner as tuning work.",
    "Alerts arrive as cases, already enriched; an agent investigates every one and a person reviews what is uncertain or severe.",
    "Every case closes with a disposition and a reason, and the numbers per rule drive tuning.",
    "Incidents have a commander, one timeline and preserved evidence from the first hour.",
    "Every known foothold is contained at once, every exposed credential rotated, and recovery comes from clean backups.",
    "Every incident ends in a blameless review whose actions are tracked to done, and the plans are exercised every quarter."],
  ["Toda fonte de log é conhecida, tem dono, tem contrato e é vigiada contra silêncio.",
    "Todo evento é normalizado num schema único e pesquisável em minutos.",
    "O dado bruto fica imutável, então tudo depois dele pode ser reprocessado.",
    "Toda regra vive no Git: revisada, testada com dados reais de ataque, documentada e com dono.",
    "A cobertura é medida contra o ATT&CK, contando só regras que passam nos testes.",
    "Sinais fracos somam risco por usuário e host; só o que precisa de uma pessoa chega a uma.",
    "Todo alerta traz suas evidências, seu contexto e seu runbook.",
    "Todo hunt termina numa regra, num dashboard ou numa lacuna documentada.",
    "Todo falso positivo volta para o dono da regra como trabalho de ajuste.",
    "Alertas chegam como casos, já enriquecidos; um agente investiga cada um e uma pessoa revisa o que é incerto ou grave.",
    "Todo caso fecha com uma disposição e um motivo, e os números por regra guiam o ajuste.",
    "Incidentes têm um comandante, uma timeline e evidências preservadas desde a primeira hora.",
    "Todo ponto conhecido é contido de uma vez, toda credencial exposta é rotacionada e a recuperação vem de backups limpos.",
    "Todo incidente termina numa revisão sem culpados com ações acompanhadas até o fim, e os planos são exercitados todo trimestre."])

// Maturity models to measure yourself against the target.
export const MATURITY = [
  { title: "SOC-CMM: SOC capability maturity model", url: "https://www.soc-cmm.com/" },
  { title: "MITRE: 11 strategies of a world-class cybersecurity operations center", url: "https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center" },
  { title: "David Bianco: A Simple Hunting Maturity Model", url: "https://detect-respond.blogspot.com/2015/10/a-simple-hunting-maturity-model.html" },
  { title: "DeTT&CT: data source and detection coverage against ATT&CK", url: "https://github.com/rabobank-cdc/DeTTECT" },
]

// Curated "awesome" lists this page borrowed from, worth following for more.
export const AWESOME = [
  { repo: "cyb3rxp/awesome-soc", url: "https://github.com/cyb3rxp/awesome-soc",
    note: L("Building, running and measuring a SOC.", "Montar, operar e medir um SOC.") },
  { repo: "infosecB/awesome-detection-engineering", url: "https://github.com/infosecB/awesome-detection-engineering",
    note: L("Detection engineering concepts, rule repositories and data sources.", "Conceitos de detection engineering, repositórios de regras e fontes de dados.") },
  { repo: "0x4D31/awesome-threat-detection", url: "https://github.com/0x4D31/awesome-threat-detection",
    note: L("Threat detection and hunting: tools, datasets, frameworks, emulation.", "Detecção e hunting: ferramentas, datasets, frameworks, emulação.") },
  { repo: "0x4D31/detection-and-response-pipeline", url: "https://github.com/0x4D31/detection-and-response-pipeline",
    note: L("Tools for each component of a detection and response pipeline, with real examples.", "Ferramentas para cada componente de uma pipeline de detecção e resposta, com exemplos reais.") },
  { repo: "meirwah/awesome-incident-response", url: "https://github.com/meirwah/awesome-incident-response",
    note: L("Incident response tools: triage, forensics, timelines, playbooks.", "Ferramentas de resposta a incidentes: triagem, forense, timelines, playbooks.") },
  { repo: "fabacab/awesome-cybersecurity-blueteam", url: "https://github.com/fabacab/awesome-cybersecurity-blueteam",
    note: L("Blue team resources across the board.", "Recursos de blue team de ponta a ponta.") },
]
