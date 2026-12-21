// Data for the detection map: the second map of the process, opened by zooming into
// the "Detection map" box of the ingestion map (src/data/log-pipeline.js).
// It stays generic on purpose: what the parts are and how they connect, with the best
// practices of each, not one vendor's way of doing it. Same shape as the ingestion map,
// checked by the same unit tests.
import { L, makeMap, withLinks } from "./maps.js"

export const VIEW = { w: 1070, h: 716 }

export const STAGES = [
  { id: "d-inputs", tone: "slate", x: 16, w: 210, title: L("Inputs", "Entradas"), sub: L("from the ingestion map", "do mapa de ingestão") },
  { id: "d-methods", tone: "violet", x: 276, w: 230, title: L("Detection methods", "Métodos de detecção"), sub: L("how a rule decides", "como uma regra decide") },
  { id: "d-scoring", tone: "orange", x: 556, w: 210, title: L("Risk & tuning", "Risco e ajuste"), sub: L("signal or alert?", "sinal ou alerta?") },
  { id: "d-output", tone: "green", x: 816, w: 230, title: L("Output", "Saída"), sub: L("one format for triage", "um formato para a triagem") },
  // A lane under the columns, not a column: its title sits above it.
  { id: "d-hunt", tone: "teal", x: 276, y: 458, w: 770, title: L("Threat hunting", "Threat hunting"), sub: L("find what no rule sees yet", "achar o que nenhuma regra vê ainda") },
]

export const NODES = [
  // Inputs
  {
    id: "det-events", stage: "d-inputs", opens: "ingestion", x: 16, y: 60, w: 210, h: 120,
    title: L("Normalized events", "Eventos normalizados"), tech: L("OCSF · hot indexes", "OCSF · índices quentes"),
    summary: L("What the ingestion map delivers: parsed, normalized, enriched events. Click to zoom back out to it.",
      "O que o mapa de ingestão entrega: eventos parseados, normalizados e enriquecidos. Clique para voltar a ele."),
    practices: L(
      ["Write rules on the schema's fields, so one rule covers every source of that event class.",
        "Know each source's delay: a rule that runs before the data lands misses it."],
      ["Escreva regras nos campos do schema, para uma regra cobrir toda fonte daquela classe de evento.",
        "Conheça o atraso de cada fonte: uma regra que roda antes de o dado chegar não vê nada."]),
    pitfall: L("A rule that silently stops matching because a source renamed a field upstream.",
      "Uma regra que para de casar em silêncio porque uma fonte renomeou um campo lá atrás."),
  },
  {
    id: "det-context", stage: "d-inputs", x: 16, y: 230, w: 210, h: 100,
    title: L("Context & intel", "Contexto e inteligência"), tech: L("assets · identities · IOCs", "ativos · identidades · IOCs"),
    summary: L("Who matters and what is known bad: asset criticality, privileged users, threat-intel indicators.",
      "Quem importa e o que é sabidamente ruim: criticidade de ativos, usuários privilegiados, indicadores de threat intel."),
    practices: L(
      ["Keep crown jewels and privileged accounts as lists rules can read.",
        "Give every indicator a source, a confidence and an expiry date."],
      ["Mantenha joias da coroa e contas privilegiadas como listas que as regras leem.",
        "Dê a todo indicador uma fonte, uma confiança e uma data de validade."]),
    pitfall: L("A threat feed with no expiry: last year's IP, now a CDN, alerting all day.",
      "Um feed de ameaças sem validade: o IP do ano passado, hoje uma CDN, alertando o dia todo."),
  },
  {
    id: "det-lake", stage: "d-inputs", x: 16, y: 484, w: 210, h: 80,
    title: L("History in the lake", "Histórico no lake"), tech: L("months · years", "meses · anos"),
    summary: L("The long tail of data that hunting and back-testing read: months or years, cheap to keep.",
      "A cauda longa de dados que o hunting e o back-testing leem: meses ou anos, barata de guardar."),
    practices: L(
      ["Back-test a new rule on the lake before it goes live: how often would it have fired?",
        "Keep the lake in the same schema as the indexes, so a hunt becomes a rule unchanged."],
      ["Teste uma regra nova no lake antes de ela entrar: quantas vezes ela teria disparado?",
        "Mantenha o lake no mesmo schema dos índices, para um hunt virar regra sem mudar nada."]),
    pitfall: L("Hunting only in the hot index, so anything older than a few weeks is invisible.",
      "Fazer hunting só no índice quente, e tudo o que tem mais de algumas semanas fica invisível."),
  },

  // Detection methods
  {
    id: "det-pattern", stage: "d-methods", x: 276, y: 60, w: 230, h: 84,
    title: L("Pattern match", "Pattern match"), tech: L("signatures · Sigma · YARA", "assinaturas · Sigma · YARA"),
    summary: L("A rule that matches a known pattern in one event: a process command line, a signature, an indicator.",
      "Uma regra que casa um padrão conhecido em um evento: linha de comando, assinatura, indicador."),
    practices: L(
      ["Aim high on the Pyramid of Pain: behaviours and tools, not hashes and IPs.",
        "Ship each rule with a test event that must match and one that must not.",
        "Only rules precise enough to wake someone up should alert on their own."],
      ["Mire alto na Pirâmide da Dor: comportamentos e ferramentas, não hashes e IPs.",
        "Entregue cada regra com um evento de teste que deve casar e um que não deve.",
        "Só regras precisas o bastante para acordar alguém devem alertar sozinhas."]),
    pitfall: L("Hundreds of brittle string matches that an attacker beats by renaming a file.",
      "Centenas de matches frágeis de string que o atacante vence renomeando um arquivo."),
  },
  {
    id: "det-correlation", stage: "d-methods", x: 276, y: 156, w: 230, h: 84,
    title: L("Correlation & sequence", "Correlação e sequência"), tech: L("count · window · order", "contagem · janela · ordem"),
    summary: L("Several events that mean something together: ten failed logins then a success, or A then B on one host.",
      "Vários eventos que juntos significam algo: dez logins falhos e depois um sucesso, ou A e depois B no mesmo host."),
    practices: L(
      ["Correlate on normalized entities (user, host, IP), not on raw strings.",
        "Size the window to the attack, and check the engine keeps state across restarts."],
      ["Correlacione por entidades normalizadas (usuário, host, IP), não por strings cruas.",
        "Dimensione a janela pelo ataque, e confira se o motor guarda estado entre reinícios."]),
    pitfall: L("A sequence rule that never fires because two sources disagree on the user's name.",
      "Uma regra de sequência que nunca dispara porque duas fontes discordam do nome do usuário."),
  },
  {
    id: "det-anomaly", stage: "d-methods", x: 276, y: 252, w: 230, h: 84,
    title: L("Anomaly & behaviour", "Anomalia e comportamento"), tech: L("baselines · UEBA · ML", "baselines · UEBA · ML"),
    summary: L("What is unusual for this user or host: a first-time country, a rare process, a spike in data out.",
      "O que é incomum para este usuário ou host: um país inédito, um processo raro, um pico de dados saindo."),
    practices: L(
      ["Baseline per entity and peer group, not across the whole company.",
        "Treat an anomaly as a risk signal to add up, rarely as an alert by itself."],
      ["Faça a baseline por entidade e grupo de pares, não da empresa inteira.",
        "Trate anomalia como sinal de risco a somar, raramente como alerta sozinha."]),
    pitfall: L("An anomaly model that alerts on every holiday, travel season and new hire.",
      "Um modelo de anomalia que alerta a cada feriado, temporada de viagens e contratação."),
  },
  {
    id: "det-intel", stage: "d-methods", x: 276, y: 348, w: 230, h: 84,
    title: L("Threat-intel match", "Match de threat intel"), tech: L("IOCs · reputation", "IOCs · reputação"),
    summary: L("Events that touch a known-bad indicator: a domain, an IP, a file hash from intel.",
      "Eventos que tocam um indicador sabidamente ruim: domínio, IP, hash de arquivo vindo de inteligência."),
    practices: L(
      ["Match at ingest and again over history when a new indicator arrives (retro-hunt).",
        "Weight by confidence and age; most IOCs are low in the Pyramid of Pain."],
      ["Faça o match na ingestão e de novo no histórico quando chega um indicador novo (retro-hunt).",
        "Pondere por confiança e idade; a maioria dos IOCs fica embaixo na Pirâmide da Dor."]),
    pitfall: L("Alerting on every hit of a low-confidence feed and burning out the analysts.",
      "Alertar em todo hit de um feed de baixa confiança e esgotar os analistas."),
  },

  // Risk & tuning
  {
    id: "det-risk", stage: "d-scoring", x: 556, y: 90, w: 210, h: 150,
    title: L("Risk score per entity", "Risco por entidade"), tech: L("points · ATT&CK · window", "pontos · ATT&CK · janela"),
    summary: L("Instead of one alert per rule, each signal adds risk points to a user or host; an alert opens when the sum or the variety of tactics crosses a line.",
      "Em vez de um alerta por regra, cada sinal soma pontos de risco a um usuário ou host; o alerta abre quando a soma ou a variedade de táticas passa de um limite."),
    practices: L(
      ["Score = rule severity × asset or user criticality, tagged with the ATT&CK technique.",
        "Alert on many distinct tactics in a window, not only on a high total.",
        "Let noisy but useful rules feed risk instead of deleting them."],
      ["Risco = severidade da regra × criticidade do ativo ou usuário, marcado com a técnica do ATT&CK.",
        "Alerte em muitas táticas distintas numa janela, não só em um total alto.",
        "Deixe regras ruidosas mas úteis somarem risco em vez de apagá-las."]),
    pitfall: L("One chatty rule that adds points all day and pushes every service account over the line.",
      "Uma regra falante que soma pontos o dia todo e empurra toda conta de serviço para cima do limite."),
  },
  {
    id: "det-tune", stage: "d-scoring", x: 556, y: 290, w: 210, h: 90,
    title: L("Suppress & tune", "Suprimir e ajustar"), tech: L("allowlists · dedupe · TTL", "allowlists · dedupe · TTL"),
    summary: L("Known-good exceptions, duplicate folding and throttling, so one incident is one alert.",
      "Exceções conhecidas, junção de duplicados e limites, para um incidente ser um alerta."),
    practices: L(
      ["Every exception has an owner, a reason and an expiry date, in the same repo as the rule.",
        "Fold duplicates by entity and time window before they reach a person."],
      ["Toda exceção tem dono, motivo e data de validade, no mesmo repositório da regra.",
        "Junte duplicados por entidade e janela de tempo antes de chegarem a uma pessoa."]),
    pitfall: L("A broad allowlist added during an incident at 3 a.m. and never removed.",
      "Uma allowlist ampla criada num incidente às 3 da manhã e nunca removida."),
  },

  // Output
  {
    id: "det-finding", stage: "d-output", x: 816, y: 180, w: 230, h: 110,
    title: L("Detection Finding", "Detection Finding"), tech: L("OCSF class 2004", "OCSF classe 2004"),
    summary: L("Every alert leaves in one format, with the rule, the entities, the evidence and the ATT&CK mapping inside.",
      "Todo alerta sai num formato único, com a regra, as entidades, as evidências e o mapeamento ATT&CK dentro."),
    practices: L(
      ["Include the evidence events or a query that finds them, not just a title.",
        "Link the rule's runbook: what to check first, and what is a known false positive."],
      ["Inclua os eventos de evidência ou uma consulta que os encontre, não só um título.",
        "Linke o runbook da regra: o que olhar primeiro e o que é falso positivo conhecido."]),
    pitfall: L("Alerts that say \"Suspicious activity\" and nothing else, so triage starts from zero.",
      "Alertas que dizem \"Atividade suspeita\" e mais nada, e a triagem começa do zero."),
  },
  {
    id: "det-next-triage", stage: "d-output", next: true, opens: "triage", x: 816, y: 340, w: 230, h: 90,
    title: L("Triage map", "Mapa de triagem"), tech: L("open the map ↘", "abrir o mapa ↘"),
    summary: L("Where this map ends: a person or an agent decides what each finding means. Click to zoom into the triage map.",
      "Onde este mapa termina: uma pessoa ou um agente decide o que cada finding significa. Clique para entrar no mapa de triagem."),
    practices: L(
      ["Send triage's verdicts back to the rule's owner: false positives are tuning work.",
        "Measure time to triage per rule, not only per analyst."],
      ["Mande os veredictos da triagem de volta ao dono da regra: falso positivo é trabalho de ajuste.",
        "Meça o tempo de triagem por regra, não só por analista."]),
    pitfall: L("A rule nobody owns that the SOC has learned to close without reading.",
      "Uma regra sem dono que o SOC aprendeu a fechar sem ler."),
  },

  // Threat hunting lane
  {
    id: "det-hunt-hypo", stage: "d-hunt", x: 276, y: 484, w: 230, h: 80,
    title: L("Hypothesis", "Hipótese"), tech: L("ATT&CK · intel · gaps", "ATT&CK · intel · lacunas"),
    summary: L("A hunt starts from a question: an ATT&CK technique you do not cover, a new intel report, a gap in the coverage map.",
      "Um hunt começa de uma pergunta: uma técnica do ATT&CK sem cobertura, um relatório novo de intel, uma lacuna no mapa de cobertura."),
    practices: L(
      ["Write the hypothesis down before querying, with the data it needs.",
        "Pick hunts from coverage gaps, not from what is easy to query."],
      ["Escreva a hipótese antes de consultar, com os dados de que ela precisa.",
        "Escolha hunts pelas lacunas de cobertura, não pelo que é fácil de consultar."]),
    pitfall: L("Hunting with no hypothesis: hours of browsing that leave nothing behind.",
      "Hunting sem hipótese: horas navegando que não deixam nada para trás."),
  },
  {
    id: "det-hunt-query", stage: "d-hunt", x: 556, y: 484, w: 210, h: 80,
    title: L("Hunt in the data", "Caçar nos dados"), tech: L("lake · notebooks", "lake · notebooks"),
    summary: L("Query the history: stack counts, rare values, timelines of one entity. Notebooks keep the work repeatable.",
      "Consulte o histórico: contagens, valores raros, linha do tempo de uma entidade. Notebooks deixam o trabalho repetível."),
    practices: L(
      ["Look for the rare: least-frequent values often beat clever queries.",
        "Save the queries and the results with the hunt, found or not."],
      ["Procure o raro: os valores menos frequentes muitas vezes vencem consultas espertas.",
        "Guarde as consultas e os resultados com o hunt, tendo achado algo ou não."]),
    pitfall: L("A great hunt that lives only in one analyst's browser history.",
      "Um ótimo hunt que vive só no histórico do navegador de um analista."),
  },
  {
    id: "det-hunt-rule", stage: "d-hunt", x: 816, y: 484, w: 230, h: 80,
    title: L("Make it a rule", "Vire regra"), tech: L("found once → detect always", "achou uma vez → detecta sempre"),
    summary: L("Whatever a hunt finds, or proves you could find, becomes a detection in the repository.",
      "O que um hunt acha, ou prova que daria para achar, vira uma detecção no repositório."),
    practices: L(
      ["Every successful hunt ends in a rule, a dashboard or a documented gap.",
        "Reuse the hunt's query and data as the rule's test case."],
      ["Todo hunt bem-sucedido termina numa regra, num dashboard ou numa lacuna documentada.",
        "Reaproveite a consulta e os dados do hunt como caso de teste da regra."]),
    pitfall: L("Finding the same thing by hand every quarter because it never became a rule.",
      "Achar a mesma coisa na mão todo trimestre porque nunca virou regra."),
  },

  // Cross-cutting
  {
    id: "det-test", stage: "cross", x: 16, y: 630, w: 250, h: 70,
    title: L("Test with emulation", "Teste com emulação"), tech: L("atomic tests · replays", "testes atômicos · replays"),
    summary: L("Run the attack, check the rule fires: small emulated techniques and recorded datasets, on every change.",
      "Rode o ataque e veja a regra disparar: técnicas emuladas e datasets gravados, a cada mudança."),
    practices: L(
      ["Replay recorded attack data in CI; run live emulation on a schedule.",
        "A rule without a passing test is a guess."],
      ["Reproduza dados de ataque gravados no CI; rode emulação ao vivo de forma agendada.",
        "Regra sem teste passando é um palpite."]),
    pitfall: L("Rules that passed once at launch and silently broke after a log format change.",
      "Regras que passaram uma vez no lançamento e quebraram em silêncio após mudar o formato do log."),
  },
  {
    id: "det-coverage", stage: "cross", x: 280, y: 630, w: 250, h: 70,
    title: L("ATT&CK coverage", "Cobertura ATT&CK"), tech: L("techniques · data sources", "técnicas · fontes"),
    summary: L("Which techniques you detect, with which data, and how well: the map that tells you what to build or hunt next.",
      "Quais técnicas você detecta, com quais dados e quão bem: o mapa que diz o que construir ou caçar a seguir."),
    practices: L(
      ["Score coverage per technique with the data source behind it.",
        "Count only tested rules as coverage."],
      ["Pontue a cobertura por técnica, com a fonte de dados por trás.",
        "Conte como cobertura só regras testadas."]),
    pitfall: L("A green ATT&CK heatmap of untested rules that would not fire.",
      "Um heatmap ATT&CK todo verde de regras não testadas que não disparariam."),
  },
  {
    id: "det-metrics", stage: "cross", x: 544, y: 630, w: 250, h: 70,
    title: L("Measure", "Medir"), tech: L("precision · volume · MTTD", "precisão · volume · MTTD"),
    summary: L("Per rule: how often it fires, how often it is right, and how fast it sees an attack.",
      "Por regra: quantas vezes dispara, quantas vezes acerta e quão rápido vê um ataque."),
    practices: L(
      ["Retire or rework rules under a precision floor you agree on.",
        "Track time from event to alert, not just alert to close."],
      ["Aposente ou refaça regras abaixo de um piso de precisão combinado.",
        "Meça o tempo do evento ao alerta, não só do alerta ao fechamento."]),
    pitfall: L("Measuring the SOC by alerts closed, which rewards closing without looking.",
      "Medir o SOC por alertas fechados, o que premia fechar sem olhar."),
  },
  {
    id: "det-dac", stage: "cross", x: 808, y: 630, w: 250, h: 70,
    title: L("Detection as code", "Detection as code"), tech: L("Git · review · CI", "Git · review · CI"),
    summary: L("Rules live in Git: reviewed like code, tested in CI, documented in one template, deployed by the pipeline.",
      "As regras vivem no Git: revisadas como código, testadas no CI, documentadas num template, publicadas pela pipeline."),
    practices: L(
      ["Document every rule the same way: goal, data, blind spots, false positives, response.",
        "Deploy only from the main branch; no hand edits in the console."],
      ["Documente toda regra do mesmo jeito: objetivo, dados, pontos cegos, falsos positivos, resposta.",
        "Publique só a partir da branch principal; nada de edição manual no console."]),
    pitfall: L("Rules edited by hand in the SIEM console, so nobody knows which version is live.",
      "Regras editadas na mão no console do SIEM, e ninguém sabe qual versão está valendo."),
  },
]

export const EDGES = [
  { from: "det-events", to: "det-pattern" },
  { from: "det-events", to: "det-correlation" },
  { from: "det-events", to: "det-anomaly" },
  { from: "det-events", to: "det-intel" },
  { from: "det-context", to: "det-anomaly", ty: 12 },
  { from: "det-context", to: "det-intel", ty: 12 },
  { from: "det-pattern", to: "det-risk" },
  { from: "det-correlation", to: "det-risk" },
  { from: "det-anomaly", to: "det-risk" },
  { from: "det-intel", to: "det-risk" },
  // High-fidelity rules alert on their own, skipping the risk sum.
  { from: "det-pattern", to: "det-tune", kind: "route", fy: 16 },
  { from: "det-risk", to: "det-tune" },
  { from: "det-tune", to: "det-finding" },
  { from: "det-finding", to: "det-next-triage", kind: "next" },
  { from: "det-hunt-hypo", to: "det-hunt-query" },
  { from: "det-lake", to: "det-hunt-query", kind: "lake", route: "M121 564 V580 H661 V564" },
  { from: "det-hunt-query", to: "det-hunt-rule" },
  { from: "det-hunt-rule", to: "det-dac", kind: "route", route: "M931 564 V630" },
]

export const STAGE_INTROS = {
  "d-inputs": L("What detection reads: the normalized events from ingestion, the context that says what matters, and the long history in the lake.",
    "O que a detecção lê: os eventos normalizados da ingestão, o contexto que diz o que importa e o histórico longo no lake."),
  "d-methods": L("Four ways a rule decides something is wrong: a known pattern, a combination of events, something unusual, or a known-bad indicator.",
    "Quatro jeitos de uma regra decidir que algo está errado: um padrão conhecido, uma combinação de eventos, algo incomum ou um indicador sabidamente ruim."),
  "d-scoring": L("Not every signal deserves a person. Risk scoring adds weak signals up per user or host, and tuning keeps one incident to one alert.",
    "Nem todo sinal merece uma pessoa. O risco soma sinais fracos por usuário ou host, e o ajuste mantém um incidente em um alerta."),
  "d-output": L("Every alert leaves in one format, rich enough that triage does not start from zero.",
    "Todo alerta sai num formato único, rico o bastante para a triagem não começar do zero."),
  "d-hunt": L("Hunting looks for what no rule catches yet, from a hypothesis, in the history. What it finds becomes a rule.",
    "O hunting procura o que nenhuma regra pega ainda, a partir de uma hipótese, no histórico. O que ele acha vira regra."),
  cross: L("What keeps detection honest: rules as code, tested with emulation, mapped to ATT&CK and measured one by one.",
    "O que mantém a detecção honesta: regras como código, testadas com emulação, mapeadas no ATT&CK e medidas uma a uma."),
}

// Further reading for this map.
export const REFS = {
  "pyramid-of-pain": { title: "David Bianco: The Pyramid of Pain", url: "https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html" },
  "ads": { title: "Palantir: Alerting and Detection Strategy framework", url: "https://github.com/palantir/alerting-detection-strategy-framework" },
  "hmm": { title: "David Bianco: A Simple Hunting Maturity Model", url: "https://detect-respond.blogspot.com/2015/10/a-simple-hunting-maturity-model.html" },
  "peak": { title: "Splunk: the PEAK threat hunting framework", url: "https://www.splunk.com/en_us/blog/security/peak-threat-hunting-framework.html" },
  "rba": { title: "Splunk: risk-based alerting", url: "https://help.splunk.com/en/splunk-enterprise-security-8/user-guide/8.9/mission-control/analyze-risk-with-risk-based-alerting-in-splunk-enterprise-security" },
  "ocsf-2004": { title: "OCSF: Detection Finding (class 2004)", url: "https://schema.ocsf.io/classes/detection_finding" },
  "security-datasets": { title: "OTRF Security Datasets: recorded attack telemetry", url: "https://github.com/OTRF/Security-Datasets" },
  "attack-data": { title: "Splunk attack_data: curated attack datasets", url: "https://github.com/splunk/attack_data" },
  "ctid-mappings": { title: "Center for Threat-Informed Defense: security stack mappings", url: "https://github.com/center-for-threat-informed-defense/security-stack-mappings" },
  "dr-pipeline": { title: "Detection and Response Pipeline: tools per component", url: "https://github.com/0x4D31/detection-and-response-pipeline" },
}

const LINKS = {
  "det-events": { topics: ["detection-engineering"], tools: ["ocsf", "opensearch", "securitylake"] },
  "det-context": { topics: ["threat-intelligence", "enrichment"], tools: ["misp", "opencti", "dynamodb"] },
  "det-lake": { topics: ["data-lake", "threat-hunting"], tools: ["athena", "iceberg", "trino"] },
  "det-pattern": { topics: ["detection-engineering"], posts: ["detection-engineering-in-the-age-of-agents"], refs: ["pyramid-of-pain"], tools: ["sigma", "yara", "suricata", "falco"] },
  "det-correlation": { topics: ["detection-engineering"], tools: ["eql", "sigma", "opensearch"] },
  "det-anomaly": { topics: ["anomaly-detection", "machine-learning"], posts: ["finding-duplicate-alerts-with-minhash"], tools: ["opensearchad", "guardduty"] },
  "det-intel": { topics: ["threat-intelligence"], refs: ["pyramid-of-pain"], tools: ["misp", "opencti"] },
  "det-risk": { topics: ["risk-based-alerting"], refs: ["rba"], tools: ["splunkrba", "elasticrisk"] },
  "det-tune": { topics: ["detection-engineering"], posts: ["finding-duplicate-alerts-with-minhash"] },
  "det-finding": { topics: ["detection-engineering"], refs: ["ocsf-2004"], tools: ["ocsf"] },
  "det-next-triage": { topics: ["agentic-triage"], posts: ["anatomy-of-an-agentic-triage-pipeline"] },
  "det-hunt-hypo": { topics: ["threat-hunting"], refs: ["peak", "hmm"], tools: ["attack", "peak"] },
  "det-hunt-query": { topics: ["threat-hunting"], refs: ["peak"], tools: ["jupyter", "athena", "trino"] },
  "det-hunt-rule": { topics: ["threat-hunting", "detection-as-code"], tools: ["sigma"] },
  "det-test": { topics: ["purple-team"], refs: ["security-datasets", "attack-data"], tools: ["atomic", "stratus"] },
  "det-coverage": { topics: ["mitre-attack"], refs: ["ctid-mappings"], tools: ["attack", "dettect"] },
  "det-metrics": { topics: ["soc-metrics"], posts: ["why-the-agentic-soc"] },
  "det-dac": { topics: ["detection-as-code"], posts: ["detection-as-code-from-scratch"], refs: ["ads"], tools: ["actions", "pysigma", "sigma"] },
}
withLinks(NODES, LINKS)

// "Why this choice": the decision behind a box, and when you would pick something else.
const WHY = {
  "det-pattern": L("Pattern matching is precise and explainable, which is why it is the first tool. But it only finds what someone already described, so on its own it misses new tradecraft: that is what the other methods and hunting are for.",
    "Pattern matching é preciso e fácil de explicar, por isso é a primeira ferramenta. Mas só acha o que alguém já descreveu, então sozinho perde técnicas novas: para isso servem os outros métodos e o hunting."),
  "det-anomaly": L("Anomalies find the unknown, but most of them are harmless (a trip, a new project). Feeding them into the risk score instead of alerting lets them count only when other signals agree.",
    "Anomalias acham o desconhecido, mas a maioria é inofensiva (uma viagem, um projeto novo). Mandar para o risco em vez de alertar deixa elas contarem só quando outros sinais concordam."),
  "det-risk": L("Pattern match or risk score? Use both. A precise rule (credential dumping on a server) should alert on its own. Weak signals (a rare process, a new country, an odd API call) each alert too often to be useful, but three of them on the same user in an hour is a story. Risk scoring adds them up per entity, so fewer, better alerts reach people and noisy rules still contribute.",
    "Pattern match ou risk score? Os dois. Uma regra precisa (dump de credenciais num servidor) deve alertar sozinha. Sinais fracos (um processo raro, um país novo, uma chamada de API estranha) alertam demais sozinhos, mas três deles no mesmo usuário em uma hora contam uma história. O risk score soma por entidade, então chegam menos alertas e melhores às pessoas, e regras ruidosas continuam contribuindo."),
  "det-finding": L("One output format means triage, automation and metrics read every rule the same way, whatever engine or vendor produced it.",
    "Um formato único de saída faz a triagem, a automação e as métricas lerem toda regra do mesmo jeito, seja qual for o motor ou o fornecedor que a gerou."),
  "det-hunt-query": L("Hunting reads the lake, not only the hot indexes, because the question is often \"has this ever happened?\" and the answer is months back.",
    "O hunting lê o lake, não só os índices quentes, porque a pergunta muitas vezes é \"isso já aconteceu alguma vez?\" e a resposta está meses atrás."),
  "det-dac": L("Rules are code that decides who gets woken up at night. Git gives review, history and rollback; CI runs the tests on every change, so a broken rule is caught before it goes silent in production.",
    "Regras são código que decide quem é acordado de madrugada. O Git dá revisão, histórico e rollback; o CI roda os testes a cada mudança, e uma regra quebrada é pega antes de ficar muda em produção."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

export const DETECTION = makeMap({
  id: "detection", VIEW, STAGES, NODES, EDGES, STAGE_INTROS, REFS,
  zoomHeight: 595, cross: { y: 588, h: 128 },
  // The hunting lane runs under the columns: its zoom is wide and short.
  zooms: { "d-hunt": [226, 440, 840, 160] },
  divider: 600,
})
