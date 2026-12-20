// Data for the response map: the fourth map of the process, opened from the "Response" box
// of the triage map (src/data/triage-map.js). What happens once a case is a confirmed
// incident, following NIST SP 800-61r3 (respond and recover, in the CSF 2.0 functions) and
// the classic contain, eradicate, recover loop: someone in command, evidence kept, the scope
// found, the attacker removed, the business back, and the lessons written down. A lane under
// the columns carries the communication that runs the whole time. Same shape as the other maps.
import { L, makeMap, withLinks } from "./maps.js"

export const VIEW = { w: 1070, h: 716 }

export const STAGES = [
  { id: "r-declare", tone: "slate", x: 16, w: 210, title: L("Declare", "Declarar"), sub: L("an incident, with someone in charge", "um incidente, com alguém no comando") },
  { id: "r-scope", tone: "violet", x: 276, w: 230, title: L("Scope", "Escopo"), sub: L("what, when, how far", "o quê, quando, até onde") },
  { id: "r-contain", tone: "orange", x: 556, w: 210, title: L("Contain & eradicate", "Conter e erradicar"), sub: L("stop it, then remove it", "parar, depois remover") },
  { id: "r-recover", tone: "green", x: 816, w: 230, title: L("Recover", "Recuperar"), sub: L("back to normal, then learn", "voltar ao normal e aprender") },
  // A lane under the columns, not a column: its title sits above it.
  { id: "r-comms", tone: "teal", x: 276, y: 458, w: 770, title: L("Communicate", "Comunicar"), sub: L("the whole time, on a cadence", "o tempo todo, com cadência") },
]

export const NODES = [
  // Declare
  {
    id: "res-incident", stage: "r-declare", opens: "triage", x: 16, y: 60, w: 210, h: 120,
    title: L("Declared incident", "Incidente declarado"), tech: L("case · severity · scope so far", "caso · severidade · escopo"),
    summary: L("What the triage map escalates: a case that is real and needs action, with its evidence. Click to zoom back out to triage.",
      "O que o mapa de triagem escala: um caso real que pede ação, com as evidências. Clique para voltar à triagem."),
    practices: L(
      ["Declare early: it is cheaper to stand down an incident than to start one late.",
        "Write down what is known, what is not, and the time you declared it."],
      ["Declare cedo: desmobilizar um incidente sai mais barato que começar um atrasado.",
        "Anote o que se sabe, o que não se sabe e a hora da declaração."]),
    pitfall: L("Investigating for two days before anyone says the word incident.",
      "Investigar por dois dias antes de alguém dizer a palavra incidente."),
  },
  {
    id: "res-command", stage: "r-declare", x: 16, y: 230, w: 210, h: 120,
    title: L("Incident command", "Comando do incidente"), tech: L("IC · scribe · comms · SMEs", "IC · escriba · comms · experts"),
    summary: L("One incident commander runs the response and does not do hands-on work; a scribe keeps the timeline, a comms lead handles updates, experts do the work.",
      "Um incident commander conduz a resposta e não põe a mão na massa; um escriba mantém a timeline, um líder de comunicação cuida das atualizações e os especialistas trabalham."),
    practices: L(
      ["Name the roles out loud at the start, and hand them over out loud.",
        "One channel and one bridge per incident, created by a tool, not by hand.",
        "Bring in legal and the business owner early on anything with data or customers."],
      ["Nomeie os papéis em voz alta no início, e passe adiante em voz alta.",
        "Um canal e uma sala por incidente, criados por uma ferramenta, não na mão.",
        "Chame o jurídico e o dono do negócio cedo em tudo que envolve dados ou clientes."]),
    pitfall: L("The most senior engineer runs the incident and debugs at the same time, and does neither well.",
      "O engenheiro mais sênior conduz o incidente e depura ao mesmo tempo, e não faz nenhum dos dois bem."),
  },

  // Scope
  {
    id: "res-evidence", stage: "r-scope", x: 276, y: 60, w: 230, h: 120,
    title: L("Preserve evidence", "Preservar evidências"), tech: L("snapshots · memory · logs", "snapshots · memória · logs"),
    summary: L("Capture what will be lost first: memory and live state, then disks, then logs, into a separate forensic account, hashed and with a chain of custody.",
      "Capture primeiro o que vai se perder: memória e estado vivo, depois discos, depois logs, numa conta forense separada, com hash e cadeia de custódia."),
    practices: L(
      ["Follow the order of volatility: memory before disk, disk before logs.",
        "Snapshot cloud volumes and copy them to an account the attacker cannot reach.",
        "Do not let evidence collection delay containment of something spreading."],
      ["Siga a ordem de volatilidade: memória antes do disco, disco antes dos logs.",
        "Tire snapshot dos volumes na nuvem e copie para uma conta fora do alcance do atacante.",
        "Não deixe a coleta de evidências atrasar a contenção de algo que está se espalhando."]),
    pitfall: L("Terminating the compromised instance first, and the only copy of the evidence with it.",
      "Encerrar primeiro a instância comprometida, e com ela a única cópia da evidência."),
  },
  {
    id: "res-scope", stage: "r-scope", x: 276, y: 230, w: 230, h: 130,
    title: L("Scope & timeline", "Escopo e timeline"), tech: L("timeline · IOCs · ATT&CK", "timeline · IOCs · ATT&CK"),
    summary: L("Find how they got in, what they touched and every place they are: one timeline, pivoting on each new indicator across the whole fleet and the lake.",
      "Descobrir como entraram, o que tocaram e todo lugar onde estão: uma timeline só, pivotando cada indicador novo pela frota inteira e pelo lake."),
    practices: L(
      ["Build one shared timeline; every finding goes on it with its source.",
        "Hunt each new indicator across every host and account, and the lake's history.",
        "Map what you find to ATT&CK, so the gaps in detection are obvious later."],
      ["Monte uma timeline compartilhada; toda descoberta entra nela com a fonte.",
        "Cace cada indicador novo em todo host e conta, e no histórico do lake.",
        "Mapeie o que achar no ATT&CK, para as lacunas de detecção ficarem claras depois."]),
    pitfall: L("Cleaning the first host you found while the attacker sits on three others.",
      "Limpar o primeiro host achado enquanto o atacante está em outros três."),
  },

  // Contain & eradicate
  {
    id: "res-contain", stage: "r-contain", x: 556, y: 60, w: 210, h: 130,
    title: L("Contain", "Conter"), tech: L("isolate · revoke · block", "isolar · revogar · bloquear"),
    summary: L("Stop the damage without destroying evidence: isolate hosts, revoke sessions and keys, block the attacker's infrastructure.",
      "Parar o estrago sem destruir evidência: isolar hosts, revogar sessões e chaves, bloquear a infraestrutura do atacante."),
    practices: L(
      ["Isolate a cloud instance with an empty security group; do not terminate it.",
        "Revoke active sessions, not only passwords: tokens outlive a reset.",
        "Contain every known foothold at once, or the attacker moves to the ones you left."],
      ["Isole uma instância na nuvem com um security group vazio; não encerre.",
        "Revogue sessões ativas, não só senhas: tokens sobrevivem a um reset.",
        "Contenha todos os pontos conhecidos de uma vez, ou o atacante pula para os que sobraram."]),
    pitfall: L("Resetting one password while the attacker's access keys and sessions keep working.",
      "Trocar uma senha enquanto as access keys e sessões do atacante continuam valendo."),
  },
  {
    id: "res-eradicate", stage: "r-contain", x: 556, y: 240, w: 210, h: 120,
    title: L("Eradicate", "Erradicar"), tech: L("persistence · creds · entry", "persistência · creds · entrada"),
    summary: L("Remove everything the attacker left and close the way in: persistence, backdoor users and keys, every exposed credential, the vulnerability they used.",
      "Remover tudo o que o atacante deixou e fechar a entrada: persistência, usuários e chaves de backdoor, toda credencial exposta, a vulnerabilidade usada."),
    practices: L(
      ["Rotate every credential the attacker could have seen, including secrets in code.",
        "Rebuild from a known-good image rather than cleaning a compromised one.",
        "Fix the initial access before bringing anything back."],
      ["Rotacione toda credencial que o atacante pode ter visto, inclusive segredos no código.",
        "Reconstrua a partir de uma imagem confiável em vez de limpar uma comprometida.",
        "Corrija o acesso inicial antes de trazer qualquer coisa de volta."]),
    pitfall: L("Declaring victory after deleting the malware, with the stolen API key still valid.",
      "Declarar vitória depois de apagar o malware, com a API key roubada ainda válida."),
  },

  // Recover
  {
    id: "res-recover", stage: "r-recover", x: 816, y: 60, w: 230, h: 120,
    title: L("Restore & watch", "Restaurar e vigiar"), tech: L("clean restore · close watch", "restauro limpo · vigilância"),
    summary: L("Bring systems back from backups you know are clean, in stages, with extra monitoring for the attacker's indicators, until the owner signs off.",
      "Trazer os sistemas de volta de backups sabidamente limpos, por etapas, com monitoramento extra dos indicadores do atacante, até o dono aprovar."),
    practices: L(
      ["Check the backup predates the compromise before restoring it.",
        "Add temporary detections for this attacker's indicators and techniques.",
        "The business owner, not security, decides when service is back to normal."],
      ["Confira se o backup é anterior ao comprometimento antes de restaurar.",
        "Crie detecções temporárias para os indicadores e técnicas deste atacante.",
        "O dono do negócio, não a segurança, decide quando o serviço voltou ao normal."]),
    pitfall: L("Restoring last night's backup, which already had the attacker's backdoor in it.",
      "Restaurar o backup de ontem à noite, que já tinha o backdoor do atacante."),
  },
  {
    id: "res-review", stage: "r-recover", x: 816, y: 230, w: 230, h: 120,
    title: L("Post-incident review", "Revisão pós-incidente"), tech: L("blameless · actions with owners", "sem culpados · ações com dono"),
    summary: L("Within two weeks: what happened, what went well, what did not, and a short list of actions, each with an owner and a date.",
      "Em até duas semanas: o que aconteceu, o que foi bem, o que não foi e uma lista curta de ações, cada uma com dono e prazo."),
    practices: L(
      ["Blameless: ask how the system let it happen, not who.",
        "Every action is a tracked ticket: a new detection, a fixed control, an updated playbook.",
        "Check the timeline: when could it have been detected, and why was it not?"],
      ["Sem culpados: pergunte como o sistema permitiu, não quem.",
        "Toda ação vira um ticket acompanhado: uma detecção nova, um controle corrigido, um playbook atualizado.",
        "Confira a timeline: quando dava para ter detectado, e por que não foi?"]),
    pitfall: L("A review with forty actions, none owned, all forgotten by the next incident.",
      "Uma revisão com quarenta ações, nenhuma com dono, todas esquecidas até o próximo incidente."),
  },

  // Communicate lane
  {
    id: "res-updates", stage: "r-comms", x: 276, y: 484, w: 230, h: 80,
    title: L("Stakeholder updates", "Atualizações"), tech: L("fixed cadence · one voice", "cadência fixa · uma voz"),
    summary: L("Leadership and affected teams get updates on a fixed schedule from one person, even when the update is \"no change\".",
      "A liderança e os times afetados recebem atualizações num horário fixo de uma pessoa só, mesmo quando a novidade é \"sem mudança\"."),
    practices: L(
      ["Same template every time: what we know, what we are doing, what we need, next update at.",
        "Assume the normal channels are compromised: have an out-of-band one ready."],
      ["Mesmo modelo sempre: o que sabemos, o que estamos fazendo, do que precisamos, próxima atualização às.",
        "Suponha que os canais normais estão comprometidos: tenha um alternativo pronto."]),
    pitfall: L("Discussing the response in the chat workspace the attacker can read.",
      "Discutir a resposta no chat que o atacante consegue ler."),
  },
  {
    id: "res-notify", stage: "r-comms", x: 556, y: 484, w: 210, h: 80,
    title: L("Notify", "Notificar"), tech: L("ANPD · customers · regulators", "ANPD · clientes · reguladores"),
    summary: L("Legal decides who must be told and by when: the ANPD within three business days under LGPD, 72 hours under GDPR, customers and contracts on their own clocks.",
      "O jurídico decide quem precisa saber e até quando: a ANPD em três dias úteis pela LGPD, 72 horas pela GDPR, clientes e contratos nos próprios prazos."),
    practices: L(
      ["Know every clock before the incident: laws, regulators, contracts, cyber insurance.",
        "Keep notification templates approved by legal, ready to fill."],
      ["Conheça todos os prazos antes do incidente: leis, reguladores, contratos, seguro cyber.",
        "Tenha modelos de notificação aprovados pelo jurídico, prontos para preencher."]),
    pitfall: L("Finding out about the three-day deadline on day four.",
      "Descobrir o prazo de três dias no quarto dia."),
  },
  {
    id: "res-share", stage: "r-comms", x: 816, y: 484, w: 230, h: 80,
    title: L("Share what you learned", "Compartilhar"), tech: L("IOCs · TLP · ISACs", "IOCs · TLP · ISACs"),
    summary: L("Indicators and techniques go to peers and sharing groups, labelled with the Traffic Light Protocol so everyone knows how far they may travel.",
      "Indicadores e técnicas vão para pares e grupos de compartilhamento, marcados com o Traffic Light Protocol para todos saberem até onde podem circular."),
    practices: L(
      ["Label everything you share with TLP, and respect the labels you receive.",
        "Share techniques, not just IOCs: they stay useful for longer."],
      ["Marque com TLP tudo o que compartilhar, e respeite as marcas que receber.",
        "Compartilhe técnicas, não só IOCs: elas continuam úteis por mais tempo."]),
    pitfall: L("Indicators that never leave the case, so the next company is hit by the same thing.",
      "Indicadores que nunca saem do caso, e a próxima empresa é atingida pela mesma coisa."),
  },

  // Cross-cutting
  {
    id: "res-plans", stage: "cross", x: 16, y: 630, w: 250, h: 70,
    title: L("Plans & playbooks", "Planos e playbooks"), tech: L("per scenario · in Git", "por cenário · no Git"),
    summary: L("A response plan that says who decides what, and a playbook for each likely scenario: ransomware, leaked keys, a compromised account, a phished user.",
      "Um plano de resposta que diz quem decide o quê, e um playbook para cada cenário provável: ransomware, chave vazada, conta comprometida, usuário que caiu em phishing."),
    practices: L(
      ["Write playbooks as checklists of actions, mapped to the techniques they answer.",
        "Keep a copy where you can reach it when the main systems are down."],
      ["Escreva playbooks como checklists de ações, mapeadas às técnicas que respondem.",
        "Guarde uma cópia onde dá para acessar com os sistemas principais fora do ar."]),
    pitfall: L("A 90-page plan in the wiki that is encrypted by the ransomware it describes.",
      "Um plano de 90 páginas na wiki, criptografado pelo ransomware que ele descreve."),
  },
  {
    id: "res-exercise", stage: "cross", x: 280, y: 630, w: 250, h: 70,
    title: L("Exercise", "Exercitar"), tech: L("tabletops · emulation", "tabletops · emulação"),
    summary: L("Tabletop exercises test the people and the plan; attack emulation tests the tools. Both, on a schedule.",
      "Exercícios de mesa testam as pessoas e o plano; emulação de ataque testa as ferramentas. Os dois, com agenda."),
    practices: L(
      ["Run a tabletop every quarter with leadership and legal in the room.",
        "Each exercise ends in tracked actions, like a real incident."],
      ["Faça um tabletop por trimestre com liderança e jurídico na sala.",
        "Todo exercício termina em ações acompanhadas, como um incidente de verdade."]),
    pitfall: L("Meeting the legal team for the first time during a real breach.",
      "Conhecer o time jurídico pela primeira vez durante um vazamento de verdade."),
  },
  {
    id: "res-access", stage: "cross", x: 544, y: 630, w: 250, h: 70,
    title: L("Ready access", "Acesso pronto"), tech: L("break-glass · forensics", "break-glass · forense"),
    summary: L("Responders' roles, a forensic account, tooling already deployed on hosts, and an outside retainer, set up before they are needed.",
      "Papéis de resposta, uma conta forense, ferramentas já instaladas nos hosts e um contrato com resposta externa, prontos antes de precisar."),
    practices: L(
      ["Pre-create incident roles and test them; never wait on an access request mid-incident.",
        "Deploy the forensic agent everywhere now: installing it during an incident tips the attacker."],
      ["Crie e teste os papéis de incidente antes; nunca espere um pedido de acesso no meio do incidente.",
        "Instale o agente forense em todo lugar agora: instalar durante o incidente avisa o atacante."]),
    pitfall: L("Losing the first six hours waiting for someone to grant access to the affected account.",
      "Perder as primeiras seis horas esperando alguém liberar acesso à conta afetada."),
  },
  {
    id: "res-improve", stage: "cross", x: 808, y: 630, w: 250, h: 70,
    title: L("Measure & improve", "Medir e melhorar"), tech: L("dwell · MTTC · MTTR", "dwell · MTTC · MTTR"),
    summary: L("Dwell time, time to contain and to recover, and how many review actions were done: the numbers that show response getting better.",
      "Dwell time, tempo até conter e até recuperar, e quantas ações das revisões foram feitas: os números que mostram a resposta melhorando."),
    practices: L(
      ["Track review actions to done, and report the ones that are late.",
        "Every incident adds at least one detection or one test to the earlier maps."],
      ["Acompanhe as ações das revisões até o fim, e reporte as atrasadas.",
        "Todo incidente acrescenta pelo menos uma detecção ou um teste aos mapas anteriores."]),
    pitfall: L("The same root cause in three incidents a year, with the same review each time.",
      "A mesma causa raiz em três incidentes no ano, com a mesma revisão a cada vez."),
  },
]

export const EDGES = [
  { from: "res-incident", to: "res-command" },
  { from: "res-command", to: "res-evidence" },
  { from: "res-command", to: "res-scope" },
  { from: "res-evidence", to: "res-scope" },
  { from: "res-scope", to: "res-contain" },
  { from: "res-contain", to: "res-eradicate" },
  // Something new turns up while removing the attacker: scope again. Response loops.
  { from: "res-eradicate", to: "res-scope", kind: "route", route: "M556 315 H506" },
  { from: "res-eradicate", to: "res-recover" },
  { from: "res-recover", to: "res-review" },
  // Communication runs alongside, from the incident commander.
  { from: "res-command", to: "res-updates", route: "M121 350 V524 H276" },
  { from: "res-updates", to: "res-notify" },
  { from: "res-notify", to: "res-share" },
  // Lessons go back into the plans, the detections and the tests.
  { from: "res-review", to: "res-improve", kind: "lake", route: "M1046 290 H1060 V615 H933 V630" },
]

export const STAGE_INTROS = {
  "r-declare": L("A confirmed case becomes an incident, and someone takes command: roles, one channel, one timeline.",
    "Um caso confirmado vira incidente, e alguém assume o comando: papéis, um canal, uma timeline."),
  "r-scope": L("Keep the evidence before it is gone, then find how they got in, what they touched and everywhere they are.",
    "Guardar as evidências antes que sumam, depois descobrir como entraram, o que tocaram e onde mais estão."),
  "r-contain": L("Stop the damage first, then remove the attacker and close the way in. Whatever turns up sends you back to scoping.",
    "Primeiro parar o estrago, depois remover o atacante e fechar a entrada. O que aparecer no caminho manda de volta ao escopo."),
  "r-recover": L("Bring the business back from clean backups and watch closely, then write down what to change.",
    "Trazer o negócio de volta de backups limpos e vigiar de perto, depois anotar o que mudar."),
  "r-comms": L("Communication runs the whole time: updates on a cadence, notifications on legal clocks, and what you learned shared with peers.",
    "A comunicação corre o tempo todo: atualizações com cadência, notificações nos prazos legais e o que se aprendeu compartilhado com os pares."),
  cross: L("What makes response work before it starts: plans and playbooks, exercises, access ready in advance, and measuring what changed.",
    "O que faz a resposta funcionar antes de começar: planos e playbooks, exercícios, acesso pronto e medir o que mudou."),
}

// Further reading for this map.
export const REFS = {
  "cisa-playbooks": { title: "CISA: Federal Government Cybersecurity Incident and Vulnerability Response Playbooks", url: "https://www.cisa.gov/news-events/news/incident-and-vulnerability-response-playbooks" },
  "aws-ir-guide": { title: "AWS Security Incident Response Guide", url: "https://docs.aws.amazon.com/whitepapers/latest/aws-security-incident-response-guide/aws-security-incident-response-guide.html" },
  "rfc-3227": { title: "RFC 3227: Guidelines for Evidence Collection and Archiving", url: "https://datatracker.ietf.org/doc/html/rfc3227" },
  "pagerduty-ir": { title: "PagerDuty Incident Response: the roles of an incident", url: "https://response.pagerduty.com/before/different_roles/" },
  "react": { title: "RE&CT: a framework of incident response actions", url: "https://atc-project.github.io/atc-react/" },
  "d3fend": { title: "MITRE D3FEND: a knowledge graph of defensive techniques", url: "https://d3fend.mitre.org/" },
  "anpd-15": { title: "ANPD: Security Incident Notification Regulation (Resolution CD/ANPD 15/2024)", url: "https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-aprova-o-regulamento-de-comunicacao-de-incidente-de-seguranca" },
  "tlp": { title: "FIRST: Traffic Light Protocol (TLP) 2.0", url: "https://www.first.org/tlp/" },
}

const LINKS = {
  "res-incident": { topics: ["incident-response"], tools: ["incidentmanager", "thehive"] },
  "res-command": { topics: ["incident-response"], refs: ["pagerduty-ir"], tools: ["pagerduty", "incidentmanager", "slack"] },
  "res-evidence": { topics: ["forensics", "incident-response"], refs: ["rfc-3227", "aws-ir-guide"], tools: ["ebs", "velociraptor", "objectlock"] },
  "res-scope": { topics: ["forensics", "threat-hunting"], tools: ["timesketch", "velociraptor", "detective", "attack"] },
  "res-contain": { topics: ["incident-response"], refs: ["aws-ir-guide", "d3fend"], tools: ["ssm", "iam", "waf", "stepfunctions"] },
  "res-eradicate": { topics: ["incident-response"], refs: ["react"], tools: ["secretsmanager", "ssm", "iam"] },
  "res-recover": { topics: ["incident-response"], tools: ["backup", "cloudwatch"] },
  "res-review": { topics: ["incident-response"], refs: ["nist-800-61r3"], tools: ["confluence", "jira"] },
  "res-updates": { topics: ["incident-response"], tools: ["slack", "pagerduty"] },
  "res-notify": { topics: ["privacy", "lgpd"], refs: ["anpd-15"] },
  "res-share": { topics: ["threat-intelligence"], refs: ["tlp"], tools: ["misp", "opencti"] },
  "res-plans": { topics: ["incident-response"], refs: ["cisa-playbooks", "react"], tools: ["react", "confluence"] },
  "res-exercise": { topics: ["purple-team"], tools: ["atomic", "stratus"] },
  "res-access": { topics: ["incident-response"], refs: ["aws-ir-guide"], tools: ["awssir", "iam", "velociraptor"] },
  "res-improve": { topics: ["soc-metrics"], tools: ["jira", "grafana"] },
}
withLinks(NODES, LINKS)

// "Why this choice": the decision behind a box, and when you would pick something else.
const WHY = {
  "res-command": L("Incidents fail on coordination more often than on skill. One commander who does not touch a keyboard keeps the whole picture, makes the calls and keeps everyone else free to work; the role is borrowed from fire fighting, where it has been tested for decades.",
    "Incidentes falham mais por coordenação do que por falta de habilidade. Um comandante que não toca no teclado mantém a visão do todo, toma as decisões e deixa os outros livres para trabalhar; o papel vem do combate a incêndios, onde é testado há décadas."),
  "res-evidence": L("Evidence first or containment first? Usually you can have both in minutes: snapshot and capture memory, then isolate. When the attacker is actively spreading or destroying data, contain first and accept the loss; a lost artifact costs less than another encrypted server.",
    "Evidência primeiro ou contenção primeiro? Normalmente dá para ter os dois em minutos: snapshot e captura de memória, depois isolar. Quando o atacante está se espalhando ou destruindo dados, contenha primeiro e aceite a perda; um artefato perdido custa menos que outro servidor criptografado."),
  "res-contain": L("Isolating instead of terminating keeps the machine and its evidence while cutting the attacker off. Containing every foothold at once matters as much: a partial move warns the attacker, who then hides better or destroys what is left.",
    "Isolar em vez de encerrar mantém a máquina e as evidências e corta o atacante. Conter todos os pontos de uma vez importa tanto quanto: um movimento parcial avisa o atacante, que se esconde melhor ou destrói o que sobrou."),
  "res-notify": L("The legal clock usually starts when you become aware, not when you finish investigating, so notification runs beside the response rather than after it. Legal owns the decision; security owns giving them facts fast.",
    "O prazo legal normalmente começa quando você toma conhecimento, não quando termina a investigação, então a notificação corre ao lado da resposta e não depois dela. A decisão é do jurídico; a segurança é dona de entregar fatos rápido."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

export const RESPONSE = makeMap({
  id: "response", VIEW, STAGES, NODES, EDGES, STAGE_INTROS, REFS,
  zoomHeight: 595, cross: { y: 588, h: 128 },
  // The communication lane runs under the columns: its zoom is wide and short.
  zooms: { "r-comms": [226, 440, 840, 160] },
  divider: 600,
})
