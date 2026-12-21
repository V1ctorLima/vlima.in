// Data for the triage map: the third map of the process, opened from the "Triage" box of
// the detection map (src/data/detection-map.js). What happens between a finding and a
// decision: one queue, cases instead of alerts, enrichment before anyone looks, an agent and
// an analyst who decide, and a verdict that either closes with a reason or opens the response
// map (src/data/response-map.js). Generic on purpose, same shape as the other maps.
import { L, makeMap, withLinks } from "./maps.js"

export const VIEW = { w: 1070, h: 716 }

export const STAGES = [
  { id: "t-intake", tone: "slate", x: 16, w: 210, title: L("Intake", "Entrada"), sub: L("everything lands in one queue", "tudo cai numa fila só") },
  { id: "t-enrich", tone: "violet", x: 276, w: 230, title: L("Group & enrich", "Agrupar e enriquecer"), sub: L("before a person looks", "antes de alguém olhar") },
  { id: "t-decide", tone: "orange", x: 556, w: 210, title: L("Investigate", "Investigar"), sub: L("what happened, how far", "o que houve, até onde") },
  { id: "t-verdict", tone: "green", x: 816, w: 230, title: L("Verdict", "Veredito"), sub: L("close with a reason or escalate", "fechar com motivo ou escalar") },
]

export const NODES = [
  // Intake
  {
    id: "tri-findings", stage: "t-intake", opens: "detection", x: 16, y: 60, w: 210, h: 120,
    title: L("Detection findings", "Findings da detecção"), tech: L("OCSF 2004 · one queue", "OCSF 2004 · uma fila"),
    summary: L("What the detection map delivers: findings in one format, with the rule, the entities and the evidence. Click to zoom back out to it.",
      "O que o mapa de detecção entrega: findings num formato único, com a regra, as entidades e as evidências. Clique para voltar a ele."),
    practices: L(
      ["One queue for every source: SIEM rules, cloud findings, EDR, email security.",
        "Reject a finding with no entity or evidence at the door, and send it back to the rule's owner."],
      ["Uma fila para toda fonte: regras do SIEM, findings de nuvem, EDR, segurança de e-mail.",
        "Recuse na porta um finding sem entidade ou evidência, e devolva ao dono da regra."]),
    pitfall: L("Five consoles, each with its own queue, and nobody looking at the fifth.",
      "Cinco consoles, cada um com sua fila, e ninguém olhando o quinto."),
  },
  {
    id: "tri-reports", stage: "t-intake", x: 16, y: 230, w: 210, h: 110,
    title: L("Reports from people", "Reportes de pessoas"), tech: L("phish button · bounty · abuse", "phishing · bounty · abuso"),
    summary: L("Not every incident starts with a rule: an employee reports a phish, a researcher sends a bug bounty report, a provider sends an abuse notice.",
      "Nem todo incidente começa numa regra: um funcionário reporta um phishing, um pesquisador manda um relatório de bug bounty, um provedor manda um aviso de abuso."),
    practices: L(
      ["Turn every report into the same finding format, so it is triaged like any alert.",
        "Thank the reporter and tell them the outcome: reports dry up when they vanish."],
      ["Transforme todo reporte no mesmo formato de finding, para ser triado como qualquer alerta.",
        "Agradeça a quem reportou e conte o resultado: reportes somem quando caem no vazio."]),
    pitfall: L("A shared mailbox for reports that nobody owns on weekends.",
      "Uma caixa de e-mail compartilhada para reportes que ninguém olha no fim de semana."),
  },

  // Group & enrich
  {
    id: "tri-group", stage: "t-enrich", x: 276, y: 60, w: 230, h: 100,
    title: L("Group into cases", "Agrupar em casos"), tech: L("entity · time window · dedupe", "entidade · janela · dedupe"),
    summary: L("Alerts about the same user or host in the same window become one case, so a person reads one story instead of twenty alerts.",
      "Alertas sobre o mesmo usuário ou host na mesma janela viram um caso, e a pessoa lê uma história em vez de vinte alertas."),
    practices: L(
      ["Group on normalized entities (user, host, IP, cloud account), not on alert titles.",
        "Attach new alerts to an open case instead of opening another one."],
      ["Agrupe por entidades normalizadas (usuário, host, IP, conta de nuvem), não pelo título do alerta.",
        "Anexe alertas novos a um caso aberto em vez de abrir outro."]),
    pitfall: L("Twenty tickets for one compromised laptop, triaged by four people who never talk.",
      "Vinte tickets para um notebook comprometido, triados por quatro pessoas que nunca conversam."),
  },
  {
    id: "tri-enrich", stage: "t-enrich", x: 276, y: 210, w: 230, h: 110,
    title: L("Enrich automatically", "Enriquecer sozinho"), tech: L("intel · asset · identity · history", "intel · ativo · usuário · histórico"),
    summary: L("Before anyone opens the case: who the user is, what the host does, what intel says about the indicators, and what this entity did before.",
      "Antes de alguém abrir o caso: quem é o usuário, o que o host faz, o que a inteligência diz dos indicadores e o que essa entidade fez antes."),
    practices: L(
      ["Answer the first five questions an analyst always asks, in the case, every time.",
        "Show prior cases and verdicts for the same entity and the same rule.",
        "Enrich with read-only lookups; nothing here changes the environment."],
      ["Responda as cinco primeiras perguntas que o analista sempre faz, no caso, toda vez.",
        "Mostre casos e veredictos anteriores da mesma entidade e da mesma regra.",
        "Enriqueça com consultas só de leitura; nada aqui muda o ambiente."]),
    pitfall: L("Analysts copying an IP into three websites for every alert, by hand, all day.",
      "Analistas copiando um IP em três sites a cada alerta, na mão, o dia todo."),
  },
  {
    id: "tri-ask", stage: "t-enrich", x: 276, y: 370, w: 230, h: 90,
    title: L("Ask the user", "Perguntar ao usuário"), tech: L("chat bot · MFA-backed answer", "bot de chat · resposta com MFA"),
    summary: L("For alerts only the user can explain (a new country, a new device, a mass download), a bot asks them, and their answer, confirmed with MFA, goes into the case.",
      "Para alertas que só o usuário explica (um país novo, um aparelho novo, um download em massa), um bot pergunta, e a resposta, confirmada com MFA, entra no caso."),
    practices: L(
      ["Confirm the answer with a second factor: an attacker with the account can answer too.",
        "A \"no, that was not me\" escalates at once."],
      ["Confirme a resposta com um segundo fator: o atacante com a conta também responde.",
        "Um \"não, não fui eu\" escala na hora."]),
    pitfall: L("Asking on the same channel the attacker controls, and closing on their \"yes, it was me\".",
      "Perguntar pelo mesmo canal que o atacante controla e fechar com o \"sim, fui eu\" dele."),
  },

  // Investigate
  {
    id: "tri-agent", stage: "t-decide", x: 556, y: 60, w: 210, h: 130,
    title: L("Agentic triage", "Triagem agêntica"), tech: L("LLM agent · read-only tools", "agente LLM · só leitura"),
    summary: L("An agent works the case the way an analyst would: queries the logs, checks the context, and writes a verdict with its evidence and its confidence.",
      "Um agente trabalha o caso como um analista: consulta os logs, confere o contexto e escreve um veredito com as evidências e a confiança."),
    practices: L(
      ["Give the agent read-only tools; actions that change things need a person's approval.",
        "Every claim in the verdict cites the query or the event behind it.",
        "Log every step the agent took, and grade its verdicts against the analysts'."],
      ["Dê ao agente ferramentas só de leitura; ações que mudam algo precisam do aval de uma pessoa.",
        "Toda afirmação do veredito cita a consulta ou o evento por trás.",
        "Registre cada passo do agente e compare os veredictos dele com os dos analistas."]),
    pitfall: L("An agent that closes cases with a confident paragraph and no evidence anyone can check.",
      "Um agente que fecha casos com um parágrafo confiante e nenhuma evidência que alguém possa conferir."),
  },
  {
    id: "tri-analyst", stage: "t-decide", x: 556, y: 240, w: 210, h: 110,
    title: L("Analyst review", "Revisão do analista"), tech: L("runbook · timeline · pivots", "runbook · timeline · pivôs"),
    summary: L("A person takes what the agent cannot settle: low confidence, high severity, or anything that needs judgement or a call to someone.",
      "Uma pessoa pega o que o agente não resolve: baixa confiança, alta severidade, ou o que pede julgamento ou uma conversa com alguém."),
    practices: L(
      ["Start from the rule's runbook: what to check first and the known false positives.",
        "Ask: is it real, what is affected, is it still happening, how far did it go?"],
      ["Comece pelo runbook da regra: o que olhar primeiro e os falsos positivos conhecidos.",
        "Pergunte: é real, o que foi afetado, ainda está acontecendo, até onde foi?"]),
    pitfall: L("Escalating everything \"to be safe\", so the incident responders learn to ignore triage too.",
      "Escalar tudo \"por segurança\", e os respondedores aprendem a ignorar a triagem também."),
  },

  // Verdict
  {
    id: "tri-severity", stage: "t-verdict", x: 816, y: 60, w: 230, h: 100,
    title: L("Severity & priority", "Severidade e prioridade"), tech: L("impact × urgency · SLA", "impacto × urgência · SLA"),
    summary: L("How bad and how urgent: what is affected and how important it is, and whether it is still happening. The answer sets who is paged and how fast.",
      "Quão grave e quão urgente: o que foi afetado, quanto importa e se ainda está acontecendo. A resposta define quem é acionado e com que pressa."),
    practices: L(
      ["Define severity levels in advance, with examples, so two analysts pick the same one.",
        "Tie each level to a response time and to who gets paged."],
      ["Defina os níveis de severidade antes, com exemplos, para dois analistas escolherem o mesmo.",
        "Ligue cada nível a um tempo de resposta e a quem é acionado."]),
    pitfall: L("Everything is \"high\", so nothing is.",
      "Tudo é \"alta\", então nada é."),
  },
  {
    id: "tri-next-response", stage: "t-verdict", next: true, opens: "response", x: 816, y: 210, w: 230, h: 90,
    title: L("Response map", "Mapa de resposta"), tech: L("open the map ↘", "abrir o mapa ↘"),
    summary: L("A true positive that needs action becomes an incident. Click to zoom into the response map.",
      "Um verdadeiro positivo que pede ação vira incidente. Clique para entrar no mapa de resposta."),
    practices: L(
      ["Hand over the case, not a summary: timeline, entities, evidence and what was already checked.",
        "Whoever escalates stays on until the incident commander takes it."],
      ["Entregue o caso, não um resumo: timeline, entidades, evidências e o que já foi conferido.",
        "Quem escala fica junto até o incident commander assumir."]),
    pitfall: L("An escalation by chat message, and the responders start triage again from zero.",
      "Uma escalação por mensagem de chat, e os respondedores recomeçam a triagem do zero."),
  },
  {
    id: "tri-close", stage: "t-verdict", x: 816, y: 350, w: 230, h: 90,
    title: L("Close with a reason", "Fechar com motivo"), tech: L("FP · benign · duplicate", "FP · benigno · duplicado"),
    summary: L("Most cases end here, and how they end is data: a false positive, a true positive that is benign (a pentest, an admin), or a duplicate.",
      "A maioria dos casos termina aqui, e o jeito que termina é dado: falso positivo, verdadeiro positivo benigno (um pentest, um admin) ou duplicado."),
    practices: L(
      ["Pick from a fixed list of dispositions, and write one line of why.",
        "Sample closed cases every week and review them, the agent's and the people's."],
      ["Escolha de uma lista fixa de disposições e escreva uma linha do porquê.",
        "Revise toda semana uma amostra de casos fechados, do agente e das pessoas."]),
    pitfall: L("\"Closed: no action needed\" on every case, so nobody learns which rules are noise.",
      "\"Fechado: sem ação\" em todo caso, e ninguém aprende quais regras são ruído."),
  },

  // Cross-cutting
  {
    id: "tri-case", stage: "cross", x: 16, y: 630, w: 250, h: 70,
    title: L("Case management", "Gestão de casos"), tech: L("one record per case", "um registro por caso"),
    summary: L("The case is the single source of truth: alerts, enrichment, the agent's work, notes, verdict and timeline, in one place.",
      "O caso é a fonte única da verdade: alertas, enriquecimento, o trabalho do agente, notas, veredito e timeline, num lugar só."),
    practices: L(
      ["Everything about the case goes in the case, not in chat threads.",
        "Keep cases searchable: last month's verdict is today's context."],
      ["Tudo sobre o caso fica no caso, não em conversas de chat.",
        "Mantenha os casos pesquisáveis: o veredito do mês passado é o contexto de hoje."]),
    pitfall: L("The real investigation lives in a chat thread that nobody can find a month later.",
      "A investigação de verdade vive numa conversa de chat que ninguém acha um mês depois."),
  },
  {
    id: "tri-soar", stage: "cross", x: 280, y: 630, w: 250, h: 70,
    title: L("Automate the steps", "Automatizar passos"), tech: L("SOAR · workflows", "SOAR · workflows"),
    summary: L("Repeated steps become workflows: enrichment, asking the user, grouping, closing known-benign cases.",
      "Passos repetidos viram workflows: enriquecimento, perguntar ao usuário, agrupar, fechar casos sabidamente benignos."),
    practices: L(
      ["Automate what analysts do the same way every time; keep judgement with people.",
        "Workflows are code: versioned, reviewed and tested like rules."],
      ["Automatize o que o analista faz sempre igual; deixe o julgamento com as pessoas.",
        "Workflows são código: versionados, revisados e testados como regras."]),
    pitfall: L("A playbook that auto-closes a whole rule because it was noisy last quarter.",
      "Um playbook que fecha sozinho uma regra inteira porque ela fez barulho no trimestre passado."),
  },
  {
    id: "tri-metrics", stage: "cross", x: 544, y: 630, w: 250, h: 70,
    title: L("Measure", "Medir"), tech: L("MTTA · FP rate", "MTTA · taxa de FP"),
    summary: L("Time to acknowledge and to verdict, false positives per rule, how often escalations were right, and how the agent's verdicts compare.",
      "Tempo até assumir e até o veredito, falsos positivos por regra, quantas escalações estavam certas e como o agente se compara."),
    practices: L(
      ["Measure per rule, not only per analyst: noise is a rule's problem.",
        "Track the share of cases closed with no person; check its quality, not just its size."],
      ["Meça por regra, não só por analista: ruído é problema da regra.",
        "Acompanhe a parcela de casos fechados sem pessoa; confira a qualidade, não só o tamanho."]),
    pitfall: L("Rewarding analysts for closing fast, and getting fast closes.",
      "Premiar analistas por fechar rápido, e ganhar fechamentos rápidos."),
  },
  {
    id: "tri-feedback", stage: "cross", x: 808, y: 630, w: 250, h: 70,
    title: L("Back to detection", "De volta à detecção"), tech: L("tuning work per rule", "ajuste por regra"),
    summary: L("Every false positive goes back to the rule's owner as tuning work, with the case that proved it.",
      "Todo falso positivo volta ao dono da regra como trabalho de ajuste, com o caso que provou."),
    practices: L(
      ["Open a tuning ticket automatically when a rule's false positives cross a line.",
        "A missed attack found by hand is a missing rule: write it."],
      ["Abra um ticket de ajuste sozinho quando os falsos positivos de uma regra passam de um limite.",
        "Um ataque perdido e achado na mão é uma regra faltando: escreva."]),
    pitfall: L("Triage quietly working around a bad rule for a year instead of fixing it.",
      "A triagem contornando em silêncio uma regra ruim por um ano em vez de consertar."),
  },
]

export const EDGES = [
  { from: "tri-findings", to: "tri-group" },
  { from: "tri-reports", to: "tri-group", ty: 12 },
  { from: "tri-group", to: "tri-enrich" },
  { from: "tri-enrich", to: "tri-ask" },
  { from: "tri-enrich", to: "tri-agent" },
  { from: "tri-ask", to: "tri-agent", ty: 30 },
  { from: "tri-agent", to: "tri-analyst" },
  { from: "tri-agent", to: "tri-severity" },
  { from: "tri-analyst", to: "tri-severity" },
  { from: "tri-agent", to: "tri-close", fy: 30 },
  { from: "tri-analyst", to: "tri-close" },
  { from: "tri-severity", to: "tri-next-response", kind: "next" },
  // Known-benign cases close by automation, skipping the people.
  { from: "tri-enrich", to: "tri-close", kind: "route", route: "M506 285 H531 V478 H880 V440" },
  // Every verdict feeds back to the rule that produced it.
  { from: "tri-close", to: "tri-feedback", kind: "lake", route: "M1000 440 V630" },
]

export const STAGE_INTROS = {
  "t-intake": L("Everything that might be an incident lands in one queue: findings from detection and reports from people.",
    "Tudo o que pode ser um incidente cai numa fila só: findings da detecção e reportes de pessoas."),
  "t-enrich": L("Before anyone looks: alerts become cases, cases get their context, and the user is asked when only they can explain.",
    "Antes de alguém olhar: alertas viram casos, os casos ganham contexto e o usuário é perguntado quando só ele explica."),
  "t-decide": L("An agent works every case with read-only tools and writes a verdict with evidence; a person takes what it cannot settle.",
    "Um agente trabalha todo caso com ferramentas de leitura e escreve um veredito com evidências; uma pessoa pega o que ele não resolve."),
  "t-verdict": L("Every case ends one of two ways: closed with a reason that teaches detection something, or escalated as an incident.",
    "Todo caso termina de um de dois jeitos: fechado com um motivo que ensina algo à detecção, ou escalado como incidente."),
  cross: L("What keeps triage honest: one record per case, automation for the repeated steps, metrics per rule, and every verdict back to detection.",
    "O que mantém a triagem honesta: um registro por caso, automação para os passos repetidos, métricas por regra e todo veredito de volta à detecção."),
}

// Further reading for this map.
export const REFS = {
  "nist-800-61r3": { title: "NIST SP 800-61r3: Incident Response Recommendations and Considerations (2025)", url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" },
  "mitre-11": { title: "MITRE: 11 strategies of a world-class cybersecurity operations center", url: "https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center" },
  "ads-triage": { title: "Palantir ADS: every alert ships with its triage and response notes", url: "https://github.com/palantir/alerting-detection-strategy-framework" },
}

const LINKS = {
  "tri-findings": { topics: ["soc"], tools: ["securityhub", "ocsf", "guardduty"] },
  "tri-reports": { topics: ["bug-bounty", "phishing"], tools: ["hackerone", "jira"] },
  "tri-group": { topics: ["soc"], posts: ["finding-duplicate-alerts-with-minhash"], tools: ["thehive", "securityhub"] },
  "tri-enrich": { topics: ["enrichment", "threat-intelligence"], tools: ["cortex", "virustotal", "misp", "opencti"] },
  "tri-ask": { topics: ["soc"], tools: ["tines", "okta"] },
  "tri-agent": { topics: ["agentic-triage"], posts: ["anatomy-of-an-agentic-triage-pipeline", "why-the-agentic-soc"], tools: ["bedrock", "mcp", "stepfunctions"] },
  "tri-analyst": { topics: ["soc"], posts: ["new-roles-for-the-agentic-soc"], refs: ["ads-triage"], tools: ["opensearch", "jupyter"] },
  "tri-severity": { topics: ["incident-response"], refs: ["nist-800-61r3"], tools: ["pagerduty"] },
  "tri-next-response": { topics: ["incident-response"], tools: ["incidentmanager"] },
  "tri-close": { topics: ["soc"], tools: ["thehive", "jira"] },
  "tri-case": { topics: ["soc"], tools: ["thehive", "iris", "jira"] },
  "tri-soar": { topics: ["automation"], tools: ["shuffle", "tines", "stepfunctions"] },
  "tri-metrics": { topics: ["soc-metrics"], refs: ["mitre-11"], posts: ["why-the-agentic-soc"], tools: ["grafana", "opensearch"] },
  "tri-feedback": { topics: ["detection-engineering"], posts: ["detection-engineering-in-the-age-of-agents"], tools: ["actions", "jira"] },
}
withLinks(NODES, LINKS)

// "Why this choice": the decision behind a box, and when you would pick something else.
const WHY = {
  "tri-group": L("People think in stories, not alerts. Grouping by entity and time turns twenty alerts into one case with a beginning and an end, and the analyst sees the attack instead of its pieces.",
    "Pessoas pensam em histórias, não em alertas. Agrupar por entidade e tempo transforma vinte alertas num caso com começo e fim, e o analista vê o ataque em vez dos pedaços."),
  "tri-ask": L("Some alerts only the user can explain, and asking takes them seconds while an analyst would spend half an hour guessing. The MFA check is what makes the answer worth anything.",
    "Alguns alertas só o usuário explica, e responder leva segundos para ele enquanto o analista gastaria meia hora adivinhando. A confirmação com MFA é o que dá valor à resposta."),
  "tri-agent": L("Agent or analyst? Both, with a line between them. The agent does the repetitive investigation on every case, so nothing waits in a queue overnight; people review what is uncertain or severe, and approve anything that changes the environment. Read-only tools and cited evidence are what make its verdicts safe to trust and easy to check.",
    "Agente ou analista? Os dois, com uma linha entre eles. O agente faz a investigação repetitiva em todo caso, e nada espera na fila de madrugada; pessoas revisam o que é incerto ou grave e aprovam qualquer coisa que mude o ambiente. Ferramentas só de leitura e evidências citadas são o que tornam os veredictos dele seguros e fáceis de conferir."),
  "tri-close": L("A disposition is cheap to record and the best tuning data there is: false positives per rule tell detection exactly where to work.",
    "Uma disposição custa pouco para registrar e é o melhor dado de ajuste que existe: falsos positivos por regra dizem à detecção exatamente onde trabalhar."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

export const TRIAGE = makeMap({
  id: "triage", VIEW, STAGES, NODES, EDGES, STAGE_INTROS, REFS,
  zoomHeight: 595, cross: { y: 588, h: 128 },
  divider: 600,
})
