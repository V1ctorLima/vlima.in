// Data for the interactive log pipeline map (src/pages/log-pipeline.js).
// Every piece of text is bilingual: { en, pt }. Positions are in the map's
// own coordinate system (a 1300 × 620 SVG viewBox), so the layout is data too
// and the unit tests can check it: every edge joins two nodes, every source
// path is connected, and nothing overlaps.

import { L, blogLinks, makeMap, pick, withLinks } from "./maps.js"

export const VIEW = { w: 1300, h: 716 }

// Columns of the map, left to right.
export const STAGES = [
  { id: "sources", tone: "slate", x: 16, w: 170, title: L("Sources", "Fontes"), sub: L("where events are born", "onde o evento nasce") },
  { id: "collect", tone: "teal", x: 226, w: 170, title: L("Collect", "Coleta"), sub: L("push or pull", "push ou pull") },
  { id: "messaging", tone: "violet", x: 436, w: 160, title: L("Messaging", "Mensageria"), sub: L("buffer and replay", "buffer e replay") },
  { id: "etl", tone: "orange", x: 636, w: 170, title: L("Process (ETL)", "Processamento (ETL)"), sub: L("Lambda · Flink · Vector", "Lambda · Flink · Vector") },
  { id: "store", tone: "blue", x: 846, w: 170, title: L("Store", "Armazenamento"), sub: L("indexes and lake", "índices e lake") },
  { id: "access", tone: "blue", x: 1036, w: 44, title: L("", ""), sub: L("", "") },
  { id: "use", tone: "green", x: 1104, w: 180, title: L("Hand-off", "Entrega"), sub: L("search, and the next maps", "busca e os próximos mapas") },
]

/*
 * Nodes. `tech` is the short line under the title: the AWS services or tools
 * that usually play the part. `practices` is the cheat sheet, `pitfall` the
 * classic mistake.
 */
export const NODES = [
  // Sources
  {
    id: "src-cloud", stage: "sources", x: 16, y: 56, w: 170, h: 80,
    title: L("Cloud audit logs", "Auditoria cloud"), tech: L("CloudTrail · Config", "CloudTrail · Config"),
    summary: L("Every API call made in the cloud accounts: who did what, from where, and whether it worked.",
      "Toda chamada de API feita nas contas de nuvem: quem fez o quê, de onde e se deu certo."),
    practices: L(
      ["Use an organization trail so new accounts are covered on day one.",
        "Deliver to a dedicated log-archive account that workload admins cannot touch.",
        "Turn on log file validation and keep data events for the buckets that matter."],
      ["Use um trail da organização para que contas novas já nasçam cobertas.",
        "Entregue numa conta de log-archive dedicada, fora do alcance dos admins das workloads.",
        "Ligue a validação dos arquivos de log e mantenha data events nos buckets que importam."]),
    pitfall: L("A trail per account, created by hand: the account nobody remembered is the one that gets used.",
      "Um trail por conta, criado à mão: a conta que ninguém lembrou é a que vai ser usada."),
  },
  {
    id: "src-network", stage: "sources", x: 16, y: 154, w: 170, h: 80,
    title: L("Network", "Rede"), tech: L("VPC Flow · WAF · DNS", "VPC Flow · WAF · DNS"),
    summary: L("Flows, firewall and resolver logs. The highest volume in most pipelines and the cheapest per event.",
      "Flows, firewall e logs do resolver. O maior volume da maioria das pipelines e o mais barato por evento."),
    practices: L(
      ["Pick the fields you need in the flow log format instead of the default set.",
        "Write them to S3, not to a log group, and pull from there.",
        "Keep DNS resolver logs: they answer most exfiltration questions."],
      ["Escolha os campos que precisa no formato do flow log em vez do padrão.",
        "Grave no S3, não num log group, e leia de lá.",
        "Guarde os logs do resolver DNS: eles respondem a maioria das perguntas sobre exfiltração."]),
    pitfall: L("Indexing every accepted flow in the hot tier. It is most of the bill and almost none of the alerts.",
      "Indexar todo flow aceito no tier quente. É a maior parte da conta e quase nenhum alerta."),
  },
  {
    id: "src-endpoint", stage: "sources", x: 16, y: 252, w: 170, h: 80,
    title: L("Endpoints & hosts", "Endpoints e hosts"), tech: L("EDR · Sysmon · auditd", "EDR · Sysmon · auditd"),
    summary: L("Process, file, network and login activity on laptops and servers.",
      "Atividade de processos, arquivos, rede e login em notebooks e servidores."),
    practices: L(
      ["Ship a tuned config (Sysmon, auditd rules) from version control, not by hand.",
        "Sync clocks with NTP: the timeline is only as good as the timestamps.",
        "Track which hosts stopped sending; silence is a signal."],
      ["Distribua uma configuração ajustada (Sysmon, regras do auditd) a partir do versionamento, não à mão.",
        "Sincronize os relógios com NTP: a linha do tempo é tão boa quanto os timestamps.",
        "Acompanhe quais hosts pararam de enviar; silêncio também é sinal."]),
    pitfall: L("Logging everything at debug level and then filtering it out in the SIEM, after paying for it.",
      "Logar tudo em nível debug e filtrar no SIEM, depois de já ter pago por isso."),
  },
  {
    id: "src-apps", stage: "sources", x: 16, y: 350, w: 170, h: 80,
    title: L("Apps & containers", "Apps e containers"), tech: L("EKS · app logs", "EKS · logs de app"),
    summary: L("Application and Kubernetes logs: audit, auth decisions, errors, admin actions.",
      "Logs de aplicação e Kubernetes: auditoria, decisões de autenticação, erros, ações de admin."),
    practices: L(
      ["Log structured JSON with a request id, user id and tenant.",
        "Turn on the Kubernetes audit log; it is off by default in many clusters.",
        "Agree on a few security events every app emits the same way (login, permission change, export)."],
      ["Logue JSON estruturado com request id, user id e tenant.",
        "Ligue o audit log do Kubernetes; em muitos clusters ele vem desligado.",
        "Combine alguns eventos de segurança que todo app emite do mesmo jeito (login, mudança de permissão, exportação)."]),
    pitfall: L("Free-text messages that only the developer who wrote them can parse.",
      "Mensagens em texto livre que só quem escreveu consegue parsear."),
  },
  {
    id: "src-saas", stage: "sources", x: 16, y: 448, w: 170, h: 80,
    title: L("SaaS & identity", "SaaS e identidade"), tech: L("Okta · M365 · GitHub", "Okta · M365 · GitHub"),
    summary: L("Identity provider, email, collaboration and code platforms. Where most intrusions start today.",
      "Provedor de identidade, e-mail, colaboração e plataformas de código. Onde a maioria das intrusões começa hoje."),
    practices: L(
      ["List every SaaS app with an audit API and who owns its log access.",
        "Check the license tier: some audit logs only exist on the paid plan.",
        "Prefer webhooks or event streams when offered; poll only when you must."],
      ["Liste todo app SaaS com API de auditoria e quem é dono do acesso aos logs.",
        "Confira o plano de licença: alguns logs de auditoria só existem no plano pago.",
        "Prefira webhooks ou streams de eventos quando houver; faça polling só quando não tiver jeito."]),
    pitfall: L("Assuming the vendor keeps the logs long enough. Many keep 30 to 90 days.",
      "Achar que o fornecedor guarda os logs por tempo suficiente. Muitos guardam de 30 a 90 dias."),
  },

  // Collect
  {
    id: "col-s3", stage: "collect", x: 226, y: 100, w: 170, h: 80,
    title: L("Pull from S3", "Leitura no S3"), tech: L("S3 event → SQS → reader", "evento S3 → SQS → leitor"),
    summary: L("The source writes files to a bucket; a notification tells a connector which object to read. Pull, not push.",
      "A fonte grava arquivos num bucket; uma notificação diz ao conector qual objeto ler. Pull, não push."),
    practices: L(
      ["Use S3 event notifications to SQS instead of listing the bucket.",
        "Read across accounts with a narrow role: s3:GetObject on one prefix, kms:Decrypt on one key.",
        "Make the reader idempotent: the same object can be announced twice."],
      ["Use notificações de evento do S3 para o SQS em vez de listar o bucket.",
        "Leia entre contas com um role estreito: s3:GetObject num prefixo, kms:Decrypt numa chave.",
        "Faça o leitor idempotente: o mesmo objeto pode ser anunciado duas vezes."]),
    pitfall: L("A cron job that lists the bucket every five minutes. It gets slower every day and misses objects.",
      "Um cron que lista o bucket a cada cinco minutos. Fica mais lento a cada dia e perde objetos."),
  },
  {
    id: "col-agent", stage: "collect", x: 226, y: 300, w: 170, h: 80,
    title: L("Agent push", "Push por agente"), tech: L("Fluent Bit · Vector", "Fluent Bit · Vector"),
    summary: L("A small agent on the host tails files and journals and pushes batches to the stream.",
      "Um agente pequeno no host lê arquivos e journals e envia lotes para o stream."),
    practices: L(
      ["Buffer on disk so a network outage does not lose events.",
        "Send over TLS with a per-host or per-cluster identity, never a shared key.",
        "Keep the agent dumb: collect and forward, do the heavy work in the ETL."],
      ["Faça buffer em disco para uma queda de rede não perder eventos.",
        "Envie por TLS com identidade por host ou por cluster, nunca uma chave compartilhada.",
        "Mantenha o agente simples: coletar e encaminhar, o trabalho pesado fica no ETL."]),
    pitfall: L("Parsing and enriching on every host: a config change becomes a fleet rollout.",
      "Parsear e enriquecer em cada host: uma mudança de configuração vira um rollout na frota inteira."),
  },
  {
    id: "col-http", stage: "collect", x: 226, y: 400, w: 170, h: 80,
    title: L("Webhooks & HTTP", "Webhooks e HTTP"), tech: L("API Gateway · HEC", "API Gateway · HEC"),
    summary: L("The source calls you: SaaS webhooks or an HTTP event collector endpoint.",
      "A fonte chama você: webhooks de SaaS ou um endpoint HTTP coletor de eventos."),
    practices: L(
      ["Verify the signature or token on every request.",
        "Acknowledge fast and write straight to the stream; process later.",
        "Rate-limit per source so one noisy tenant cannot starve the rest."],
      ["Valide a assinatura ou o token em toda requisição.",
        "Responda rápido e grave direto no stream; processe depois.",
        "Limite a taxa por fonte para um tenant barulhento não sufocar os outros."]),
    pitfall: L("Doing the ETL inside the webhook handler. The vendor times out, retries and you get duplicates.",
      "Fazer o ETL dentro do handler do webhook. O fornecedor estoura o timeout, tenta de novo e você ganha duplicados."),
  },
  {
    id: "col-api", stage: "collect", x: 226, y: 492, w: 170, h: 80,
    title: L("API connectors", "Conectores de API"), tech: L("Lambda + Scheduler", "Lambda + Scheduler"),
    summary: L("A scheduled function polls a vendor's audit API and keeps a checkpoint of where it stopped.",
      "Uma função agendada consulta a API de auditoria do fornecedor e guarda um checkpoint de onde parou."),
    practices: L(
      ["Store the checkpoint (cursor or last timestamp) outside the function, e.g. in DynamoDB.",
        "Overlap the window a little and dedupe, because APIs deliver late events.",
        "Alert when a connector has not advanced its checkpoint for an hour."],
      ["Guarde o checkpoint (cursor ou último timestamp) fora da função, por exemplo no DynamoDB.",
        "Sobreponha um pouco a janela e deduplique, porque APIs entregam eventos atrasados.",
        "Alerte quando um conector passar uma hora sem avançar o checkpoint."]),
    pitfall: L("A token that expires quietly and a connector that reports success with zero events.",
      "Um token que expira em silêncio e um conector que reporta sucesso com zero eventos."),
  },

  // Messaging
  {
    id: "msg-queue", stage: "messaging", opens: "queue", x: 436, y: 100, w: 160, h: 90,
    title: L("Queue + DLQ", "Fila + DLQ"), tech: L("Amazon SQS", "Amazon SQS"),
    summary: L("Holds the work items (which object to read) until a worker takes them. Failures go to a dead-letter queue.",
      "Guarda os itens de trabalho (qual objeto ler) até um worker pegar. Falhas vão para uma dead-letter queue."),
    practices: L(
      ["Set a visibility timeout longer than the slowest read.",
        "Always attach a DLQ and alarm on its depth.",
        "Scale workers on queue age, not on CPU."],
      ["Configure um visibility timeout maior que a leitura mais lenta.",
        "Sempre ligue uma DLQ e crie alarme pela profundidade dela.",
        "Escale os workers pela idade da fila, não pela CPU."]),
    pitfall: L("No DLQ: a poison message is retried forever, or silently dropped.",
      "Sem DLQ: uma mensagem envenenada é reprocessada para sempre, ou descartada em silêncio."),
  },
  {
    id: "msg-stream", stage: "messaging", opens: "stream", x: 436, y: 260, w: 160, h: 220,
    title: L("Event stream", "Stream de logs"), tech: L("Kinesis · MSK (Kafka)", "Kinesis · MSK (Kafka)"),
    summary: L("A durable, ordered log between collection and processing. Producers and consumers scale on their own, and you can replay.",
      "Um log durável e ordenado entre coleta e processamento. Produtores e consumidores escalam sozinhos, e dá para fazer replay."),
    practices: L(
      ["Partition by source or host so related events stay in order.",
        "Keep retention long enough to replay a bad deploy of the ETL (days, not hours).",
        "Several consumers read the same stream: ETL, raw archive, real-time rules."],
      ["Particione por fonte ou host para eventos relacionados ficarem em ordem.",
        "Mantenha retenção suficiente para fazer replay depois de um deploy ruim do ETL (dias, não horas).",
        "Vários consumidores leem o mesmo stream: ETL, arquivo bruto, regras em tempo real."]),
    pitfall: L("Agents writing straight into the SIEM: a slow index means lost events at the edge.",
      "Agentes gravando direto no SIEM: um índice lento vira evento perdido na ponta."),
  },

  // ETL
  {
    id: "etl-parse", stage: "etl", x: 636, y: 76, w: 170, h: 80,
    title: L("Parse", "Parsing"), tech: L("JSON · syslog · CEF", "JSON · syslog · CEF"),
    summary: L("Turn bytes into fields: split batches, decode the format, read the event time.",
      "Transformar bytes em campos: separar lotes, decodificar o formato, ler a hora do evento."),
    practices: L(
      ["Use the event's own time, in UTC, and keep the ingest time next to it.",
        "Send what fails to parse to a side output, with the reason; never drop it.",
        "Keep one parser per source, versioned and tested with real samples."],
      ["Use a hora do próprio evento, em UTC, e guarde a hora de ingestão ao lado.",
        "Mande o que falhar no parsing para uma saída lateral, com o motivo; nunca descarte.",
        "Tenha um parser por fonte, versionado e testado com amostras reais."]),
    pitfall: L("Regexes written against last year's format. The vendor added a field and half the events fail.",
      "Regex escrita para o formato do ano passado. O fornecedor adicionou um campo e metade dos eventos falha."),
  },
  {
    id: "etl-normalize", stage: "etl", x: 636, y: 172, w: 170, h: 80,
    title: L("Normalize (OCSF)", "Normalizar (OCSF)"), tech: L("OCSF · ECS", "OCSF · ECS"),
    summary: L("Map every source to one schema, so a login looks the same from Okta, AWS or Linux.",
      "Mapear toda fonte para um schema único, para um login ter a mesma cara no Okta, na AWS ou no Linux."),
    practices: L(
      ["Choose one schema (OCSF is what Security Lake speaks) and document the mappings.",
        "Keep the original event in a raw field for the cases the mapping did not foresee.",
        "Write detections against the schema, not against a vendor's field names."],
      ["Escolha um schema (OCSF é o que o Security Lake fala) e documente os mapeamentos.",
        "Guarde o evento original num campo raw para os casos que o mapeamento não previu.",
        "Escreva detecções sobre o schema, não sobre os nomes de campo de um fornecedor."]),
    pitfall: L("Every team inventing its own field for the same thing: user, username, user_name, actor.",
      "Cada time inventando o próprio campo para a mesma coisa: user, username, user_name, actor."),
  },
  {
    id: "etl-clean", stage: "etl", x: 636, y: 268, w: 170, h: 80,
    title: L("Clean up & mask", "Limpar e mascarar"), tech: L("drop · dedupe · PII", "drop · dedupe · PII"),
    summary: L("Remove empty and useless fields, drop exact duplicates, and mask personal data you do not need to read.",
      "Remover campos vazios e inúteis, descartar duplicados exatos e mascarar dados pessoais que você não precisa ler."),
    practices: L(
      ["Hash or tokenize personal data that is only used for joins.",
        "Never log secrets: scrub tokens and passwords that leak into messages.",
        "Measure bytes saved per rule, so cleanup is a number, not a feeling."],
      ["Faça hash ou tokenize dados pessoais usados só para cruzar informações.",
        "Nunca logue segredos: limpe tokens e senhas que vazam nas mensagens.",
        "Meça os bytes economizados por regra, para a limpeza ser um número, não uma impressão."]),
    pitfall: L("Masking the field your investigations need, and finding out during an incident.",
      "Mascarar o campo de que a investigação precisa, e descobrir isso no meio de um incidente."),
  },
  {
    id: "etl-filter", stage: "etl", x: 636, y: 364, w: 170, h: 80,
    title: L("Filter & route", "Filtrar e rotear"), tech: L("keep · sample · lake", "manter · amostrar · lake"),
    summary: L("Decide where each event goes. Not every log deserves the expensive hot index.",
      "Decidir para onde cada evento vai. Nem todo log merece o índice quente, que é caro."),
    practices: L(
      ["Route, do not delete: low-value events go to the lake only, still searchable.",
        "Write filters as code, with a reason and an owner for each.",
        "Never filter what a detection depends on; test it like a detection."],
      ["Roteie, não apague: eventos de pouco valor vão só para o lake, ainda pesquisáveis.",
        "Escreva filtros como código, cada um com motivo e dono.",
        "Nunca filtre o que uma detecção usa; teste como se fosse uma detecção."]),
    pitfall: L("A filter added to save money that blinds an alert nobody connected to it.",
      "Um filtro criado para economizar que cega um alerta que ninguém associou a ele."),
  },
  {
    id: "etl-enrich", stage: "etl", x: 636, y: 460, w: 170, h: 80,
    title: L("Enrich", "Enriquecer"), tech: L("CMDB · IdP · GeoIP · TI", "CMDB · IdP · GeoIP · TI"),
    summary: L("Add the context an analyst would look up anyway: who the user is, what the host is, where the IP is.",
      "Adicionar o contexto que o analista buscaria de qualquer jeito: quem é o usuário, o que é o host, onde fica o IP."),
    practices: L(
      ["Enrich from cached lookups (asset inventory, IdP, threat intel), not live API calls per event.",
        "Stamp each enrichment with its source and time; context goes stale.",
        "Add the owner team: it is what routes the alert later."],
      ["Enriqueça a partir de lookups em cache (inventário, IdP, threat intel), não de chamadas de API por evento.",
        "Marque cada enriquecimento com a fonte e a hora; contexto envelhece.",
        "Adicione o time dono: é isso que roteia o alerta depois."]),
    pitfall: L("Enriching at query time only: the asset owner of last March is gone by the time you investigate.",
      "Enriquecer só na hora da consulta: o dono do ativo em março já não existe quando você investiga."),
  },

  // Store
  {
    id: "idx-identity", stage: "store", x: 846, y: 56, w: 170, h: 56,
    title: L("Identity", "Identidade"), tech: L("index identity-*", "índice identity-*"),
    summary: L("Logins, MFA, role changes and SaaS admin actions, kept hot for fast search.",
      "Logins, MFA, mudanças de papel e ações de admin em SaaS, no tier quente para busca rápida."),
    practices: L(
      ["One index pattern per domain, with its own retention and its own readers.",
        "Daily or size-based rollover with index lifecycle (hot, warm, delete).",
        "Field mappings come from the schema, never from dynamic guessing."],
      ["Um padrão de índice por domínio, com retenção e leitores próprios.",
        "Rollover diário ou por tamanho com ciclo de vida (hot, warm, delete).",
        "Os mapeamentos de campo vêm do schema, nunca de adivinhação dinâmica."]),
    pitfall: L("One giant index for everything, where access is all or nothing.",
      "Um índice gigante para tudo, onde o acesso é tudo ou nada."),
  },
  {
    id: "idx-cloud", stage: "store", x: 846, y: 122, w: 170, h: 56,
    title: L("Cloud", "Nuvem"), tech: L("index cloud-*", "índice cloud-*"),
    summary: L("Control-plane activity of the cloud accounts, mapped to the schema.",
      "Atividade do plano de controle das contas de nuvem, mapeada no schema."),
    practices: L(
      ["Keep the account id and region as fields, so access can be scoped by them.",
        "Index the writes and the sensitive reads; send the noisy reads to the lake."],
      ["Mantenha o id da conta e a região como campos, para dar para restringir o acesso por eles.",
        "Indexe as escritas e as leituras sensíveis; mande as leituras barulhentas para o lake."]),
    pitfall: L("Giving every engineer read access to every account's trail.",
      "Dar a todo engenheiro leitura no trail de todas as contas."),
  },
  {
    id: "idx-host", stage: "store", x: 846, y: 188, w: 170, h: 56,
    title: L("Hosts & apps", "Hosts e apps"), tech: L("index host-*", "índice host-*"),
    summary: L("Endpoint, server and application events, the bulk of what an investigation reads.",
      "Eventos de endpoints, servidores e aplicações, a maior parte do que uma investigação lê."),
    practices: L(
      ["Use document-level security so an app team sees its own services only.",
        "Keep the high-value process and auth events hot; move the rest to warm."],
      ["Use segurança por documento para um time de app ver só os próprios serviços.",
        "Mantenha quentes os eventos de processo e autenticação de alto valor; mova o resto para warm."]),
    pitfall: L("Copying production app logs, with customer data, into an index the whole company can read.",
      "Copiar logs de produção, com dados de clientes, para um índice que a empresa inteira lê."),
  },
  {
    id: "idx-network", stage: "store", x: 846, y: 254, w: 170, h: 56,
    title: L("Network", "Rede"), tech: L("index network-*", "índice network-*"),
    summary: L("Denied flows, WAF blocks and DNS answers: the network events that alerts use.",
      "Flows negados, bloqueios do WAF e respostas DNS: os eventos de rede que os alertas usam."),
    practices: L(
      ["Index the denies and the rare; keep the full flow history in the lake.",
        "Roll up repetitive flows into counts per pair and window."],
      ["Indexe os bloqueios e o que é raro; guarde o histórico completo de flows no lake.",
        "Agregue flows repetitivos em contagens por par e janela."]),
    pitfall: L("A 30-day hot index of every packet summary, searched twice a year.",
      "Um índice quente de 30 dias com o resumo de cada pacote, pesquisado duas vezes por ano."),
  },
  {
    id: "lake-curated", stage: "store", x: 846, y: 360, w: 170, h: 80,
    title: L("Lake · curated", "Lake · curado"), tech: L("Iceberg · Security Lake", "Iceberg · Security Lake"),
    summary: L("Every normalized event, after ETL, in open columnar tables. Cheap, long retention, queryable with SQL.",
      "Todo evento normalizado, depois do ETL, em tabelas colunares abertas. Barato, retenção longa, consultável com SQL."),
    practices: L(
      ["Partition by event class, date and account or region.",
        "Use an open table format and the same schema as the indexes (OCSF).",
        "Grant access by table and column with Lake Formation."],
      ["Particione por classe de evento, data e conta ou região.",
        "Use um formato de tabela aberto e o mesmo schema dos índices (OCSF).",
        "Conceda acesso por tabela e coluna com o Lake Formation."]),
    pitfall: L("Millions of tiny files. Compact them, or every query pays for the listing.",
      "Milhões de arquivos minúsculos. Compacte, ou toda consulta paga pela listagem."),
  },
  {
    id: "lake-raw", stage: "store", x: 846, y: 460, w: 170, h: 80,
    title: L("Lake · raw", "Lake · bruto"), tech: L("S3 · Object Lock", "S3 · Object Lock"),
    summary: L("A copy of everything as it arrived, before any processing. The safety net for replays and for evidence.",
      "Uma cópia de tudo como chegou, antes de qualquer processamento. A rede de segurança para replay e para evidência."),
    practices: L(
      ["Land raw first: if the ETL has a bug, reprocess from here.",
        "Make it immutable (Object Lock) and readable only by a few.",
        "Move it to colder storage classes with lifecycle rules."],
      ["Grave o bruto primeiro: se o ETL tiver bug, reprocesse a partir daqui.",
        "Deixe imutável (Object Lock) e legível por poucos.",
        "Mova para classes de armazenamento mais frias com regras de ciclo de vida."]),
    pitfall: L("Only keeping the processed copy. One bad parser release and the original is gone.",
      "Guardar só a cópia processada. Uma versão ruim do parser e o original se perde."),
  },

  // Access control
  {
    id: "rbac", stage: "access", x: 1036, y: 56, w: 44, h: 484,
    title: L("Access control · RBAC", "Controle de acesso · RBAC"), tech: L("roles · DLS · Lake Formation", "papéis · DLS · Lake Formation"),
    summary: L("Every read goes through a role. Each index and table has its own readers, and some fields are hidden.",
      "Toda leitura passa por um papel. Cada índice e tabela tem leitores próprios, e alguns campos ficam ocultos."),
    practices: L(
      ["Map roles to groups in the identity provider (SSO), never to local users.",
        "Scope by index, by document (account, team) and by field (mask PII).",
        "Log the searches themselves: who looked at what is audit data too."],
      ["Mapeie papéis para grupos do provedor de identidade (SSO), nunca para usuários locais.",
        "Restrinja por índice, por documento (conta, time) e por campo (mascarar PII).",
        "Logue as próprias buscas: quem olhou o quê também é dado de auditoria."]),
    pitfall: L("Everybody is admin because the roles were going to be done later.",
      "Todo mundo é admin porque os papéis iam ser feitos depois."),
  },

  // Hand-off: where ingestion ends and the next maps begin
  {
    id: "use-search", stage: "use", x: 1104, y: 60, w: 180, h: 120,
    title: L("Search & federated", "Busca e federada"), tech: L("OpenSearch · Athena", "OpenSearch · Athena"),
    summary: L("Analysts search the hot indexes, and query the lake where it lies, joined with the indexes, without ingesting it again.",
      "Analistas pesquisam os índices quentes e consultam o lake onde ele está, cruzando com os índices, sem ingerir de novo."),
    practices: L(
      ["Keep the hot window to what is searched daily, usually weeks; older questions go to the lake.",
        "Same schema in index and lake, so one query shape works in both (OpenSearch direct query, Athena).",
        "Put limits on scanned bytes per query and per user."],
      ["Deixe a janela quente do tamanho do que é pesquisado todo dia, em geral semanas; perguntas antigas vão para o lake.",
        "O mesmo schema no índice e no lake, para o mesmo formato de consulta funcionar nos dois (direct query do OpenSearch, Athena).",
        "Limite os bytes lidos por consulta e por usuário."]),
    pitfall: L("Unpartitioned tables: a one-day question scans five years.",
      "Tabelas sem partição: uma pergunta sobre um dia lê cinco anos."),
    topics: ["federated-search", "data-lake"],
    refs: ["opensearch-direct-query"],
  },
  {
    id: "next-detection", stage: "use", next: true, opens: "detection", x: 1104, y: 230, w: 180, h: 90,
    title: L("Detection map", "Mapa de detecção"), tech: L("open the map ↘", "abrir o mapa ↘"),
    summary: L("Where this map ends: rules read the normalized data and emit signals. Click to zoom into its own map.",
      "Onde este mapa termina: regras leem os dados normalizados e emitem sinais. Clique para entrar no mapa dela."),
    practices: L(
      ["Write rules on the schema, never on a vendor's raw field names.",
        "Emit every signal in one format (OCSF Detection Finding, class 2004), so triage reads every rule the same way."],
      ["Escreva regras sobre o schema, nunca sobre os nomes crus de campo do fornecedor.",
        "Emita todo sinal num formato único (Detection Finding do OCSF, classe 2004), para a triagem ler toda regra do mesmo jeito."]),
    pitfall: L("Rules written on raw vendor fields that break when the source changes.",
      "Regras escritas sobre campos crus do fornecedor, que quebram quando a fonte muda."),
    topics: ["detection-engineering", "detection-as-code"],
    posts: ["detection-engineering-in-the-age-of-agents"],
  },
  {
    id: "next-triage", stage: "use", next: true, opens: "triage", x: 1104, y: 370, w: 180, h: 90,
    title: L("Triage map", "Mapa de triagem"), tech: L("open the map ↘", "abrir o mapa ↘"),
    summary: L("Signals arrive with the context ingestion already added. Triage, and the agent that helps with it, have their own map: click to zoom into it.",
      "Os sinais chegam com o contexto que a ingestão já adicionou. A triagem, e o agente que ajuda nela, têm um mapa próprio: clique para entrar nele."),
    practices: L(
      ["Everything an analyst looks up first should already be in the event: owner, asset, identity.",
        "Keep the path from a signal back to its raw event one click away."],
      ["Tudo que o analista busca primeiro já deveria estar no evento: dono, ativo, identidade.",
        "Mantenha o caminho de um sinal até o evento bruto a um clique de distância."]),
    pitfall: L("Alerts that arrive with an IP and nothing else, so every triage starts with ten lookups.",
      "Alertas que chegam só com um IP, e toda triagem começa com dez consultas."),
    topics: ["agentic-triage"],
    posts: ["anatomy-of-an-agentic-triage-pipeline"],
  },

  // Across the whole pipeline
  {
    id: "x-security", stage: "cross", x: 16, y: 630, w: 300, h: 70,
    title: L("Secure the pipe", "Proteja o caminho"), tech: L("KMS · IAM · VPC endpoints", "KMS · IAM · VPC endpoints"),
    summary: L("The pipeline carries the evidence of an attack, so it is a target too.",
      "A pipeline carrega a evidência do ataque, então também é um alvo."),
    practices: L(
      ["Encrypt at rest and in transit with keys the log owners control.",
        "One role per stage, least privilege, no long-lived keys.",
        "Keep traffic private with VPC endpoints; alert when logging is turned off."],
      ["Criptografe em repouso e em trânsito com chaves controladas pelos donos dos logs.",
        "Um papel por etapa, mínimo privilégio, sem chaves de longa duração.",
        "Mantenha o tráfego privado com VPC endpoints; alerte quando alguém desligar um log."]),
    pitfall: L("The attacker's first step, StopLogging, going unnoticed.",
      "O primeiro passo do atacante, StopLogging, passando despercebido."),
  },
  {
    id: "x-observe", stage: "cross", x: 336, y: 630, w: 300, h: 70,
    title: L("Pipeline health & silence", "Saúde e silêncio"), tech: L("lag · drops · DLQ · heartbeats", "atraso · descartes · DLQ · heartbeat"),
    summary: L("Know when any stage fails, and when a source simply stops sending, before an investigation needs it.",
      "Saber quando qualquer etapa falha, e quando uma fonte simplesmente para de enviar, antes que uma investigação precise dela."),
    practices: L(
      ["Dashboard per source: events in, events out, parse failures, end-to-end delay.",
        "Alarm on stream iterator age, DLQ depth and connectors whose checkpoint stopped moving.",
        "Silent-source alerts: compare each source, account and host with its own baseline for the same hour last week.",
        "Send a synthetic canary event through the pipeline every few minutes and alert if it does not arrive."],
      ["Um painel por fonte: eventos que entram, que saem, falhas de parsing, atraso ponta a ponta.",
        "Alarmes pela idade do iterator do stream, pela profundidade da DLQ e por conectores cujo checkpoint parou.",
        "Alertas de fonte silenciosa: compare cada fonte, conta e host com a própria linha de base da mesma hora na semana anterior.",
        "Mande um evento canário sintético pela pipeline a cada poucos minutos e alerte se ele não chegar."]),
    pitfall: L("Learning that a source died three weeks ago, from an incident report.",
      "Descobrir que uma fonte morreu há três semanas, pelo relatório de um incidente."),
  },
  {
    id: "x-schema", stage: "cross", x: 656, y: 630, w: 300, h: 70,
    title: L("Log contract watchers", "Watchers de contrato"), tech: L("fields · types · freshness", "campos · tipos · frescor"),
    summary: L("Each source has a written contract: the fields, types and volume it promises. Watchers check live traffic against it.",
      "Cada fonte tem um contrato escrito: os campos, tipos e volume que ela promete. Watchers conferem o tráfego real contra ele."),
    practices: L(
      ["Write the contract per source: required fields, types, allowed values, expected volume and delay.",
        "Run watchers on the stream that count contract violations per source and alert on a jump.",
        "Run every parser against a sample of real events in CI, and version the schema.",
        "Tell detection owners which rules read a field before the contract changes."],
      ["Escreva o contrato por fonte: campos obrigatórios, tipos, valores aceitos, volume e atraso esperados.",
        "Rode watchers no stream que contam violações de contrato por fonte e alertam num salto.",
        "Rode todo parser contra uma amostra de eventos reais no CI, e versione o schema.",
        "Avise os donos das detecções quais regras leem um campo antes de o contrato mudar."]),
    pitfall: L("A vendor renames a field; every event still arrives, and the detection that read it never fires again.",
      "O fornecedor renomeia um campo; todo evento continua chegando, e a detecção que lia esse campo nunca mais dispara."),
  },
  {
    id: "x-cost", stage: "cross", x: 976, y: 630, w: 308, h: 70,
    title: L("Retention & cost", "Retenção e custo"), tech: L("hot · warm · cold · lake", "quente · morno · frio · lake"),
    summary: L("Decide how long each kind of data lives in each tier, from how it is used and what the rules require.",
      "Decidir quanto tempo cada tipo de dado vive em cada tier, pelo uso e pelo que as normas exigem."),
    practices: L(
      ["Hot for weeks, lake for years: write the retention per source down.",
        "Review the top ten sources by volume every quarter."],
      ["Quente por semanas, lake por anos: escreva a retenção por fonte.",
        "Revise as dez maiores fontes por volume a cada trimestre."]),
    pitfall: L("One retention for everything, set by the most demanding regulation.",
      "Uma retenção única para tudo, definida pela norma mais exigente."),
  },
]

// Edges: from → to. `kind: "lake"` is the copy to the lake, `kind: "route"`
// the filter's lake-only route. `route` is a hand-drawn path where a curve
// would cross other boxes.
export const EDGES = [
  { from: "src-cloud", to: "col-s3" },
  { from: "src-network", to: "col-s3" },
  { from: "src-endpoint", to: "col-agent" },
  { from: "src-apps", to: "col-agent" },
  { from: "src-saas", to: "col-http" },
  { from: "src-saas", to: "col-api" },
  { from: "col-s3", to: "msg-queue" },
  { from: "col-agent", to: "msg-stream" },
  { from: "col-http", to: "msg-stream" },
  { from: "col-api", to: "msg-stream" },
  { from: "msg-queue", to: "etl-parse" },
  { from: "msg-stream", to: "etl-parse" },
  { from: "msg-stream", to: "lake-raw", kind: "lake", route: "M516 480 V588 H931 V540" },
  { from: "etl-parse", to: "etl-normalize" },
  { from: "etl-normalize", to: "etl-clean" },
  { from: "etl-clean", to: "etl-filter" },
  { from: "etl-filter", to: "etl-enrich" },
  { from: "etl-filter", to: "lake-curated", kind: "route", ty: -12 },
  { from: "etl-enrich", to: "idx-identity" },
  { from: "etl-enrich", to: "idx-cloud" },
  { from: "etl-enrich", to: "idx-host" },
  { from: "etl-enrich", to: "idx-network" },
  { from: "etl-enrich", to: "lake-curated", kind: "lake", ty: 12 },
  { from: "idx-identity", to: "rbac" },
  { from: "idx-cloud", to: "rbac" },
  { from: "idx-host", to: "rbac" },
  { from: "idx-network", to: "rbac" },
  { from: "lake-curated", to: "rbac" },
  { from: "lake-raw", to: "rbac" },
  { from: "rbac", to: "use-search" },
  { from: "rbac", to: "next-detection", kind: "next" },
  { from: "next-detection", to: "next-triage", kind: "next" },
]

const ETL = ["etl-parse", "etl-normalize", "etl-clean", "etl-filter", "etl-enrich"]
const USE = ["rbac", "use-search", "next-detection", "next-triage"]

// "Follow a source": the path one kind of log takes, end to end.
export const SOURCES = [
  { id: "cloud", title: L("CloudTrail", "CloudTrail"),
    path: ["src-cloud", "col-s3", "msg-queue", ...ETL, "idx-cloud", "idx-identity", "lake-curated", ...USE],
    note: L("Already lands in S3, so S3 is its raw copy: pull it with a queue, never re-upload it.",
      "Já chega no S3, então o S3 é a cópia bruta: leia com uma fila, nunca reenvie.") },
  { id: "network", title: L("VPC Flow Logs", "VPC Flow Logs"),
    path: ["src-network", "col-s3", "msg-queue", ...ETL, "idx-network", "lake-curated", ...USE],
    note: L("The volume giant: only denies and rare flows reach the index, the rest goes to the lake.",
      "O gigante de volume: só bloqueios e flows raros chegam ao índice, o resto vai para o lake.") },
  { id: "endpoint", title: L("Endpoint / EDR", "Endpoint / EDR"),
    path: ["src-endpoint", "col-agent", "msg-stream", "lake-raw", ...ETL, "idx-host", "lake-curated", ...USE],
    note: L("Pushed by an agent into the stream, copied raw to the lake, then processed.",
      "Enviado por agente para o stream, copiado bruto para o lake e então processado.") },
  { id: "apps", title: L("Kubernetes & apps", "Kubernetes e apps"),
    path: ["src-apps", "col-agent", "msg-stream", "lake-raw", ...ETL, "idx-host", "lake-curated", ...USE],
    note: L("Structured app logs ride the same agent and stream as the hosts.",
      "Logs estruturados de app usam o mesmo agente e stream dos hosts.") },
  { id: "saas", title: L("Okta, M365, GitHub", "Okta, M365, GitHub"),
    path: ["src-saas", "col-http", "col-api", "msg-stream", "lake-raw", ...ETL, "idx-identity", "lake-curated", ...USE],
    note: L("Webhooks where the vendor offers them, API polling with a checkpoint where it does not.",
      "Webhooks quando o fornecedor oferece, polling de API com checkpoint quando não."),
  },
]

// "View as": what each role can read. Ids are store nodes.
export const ROLES = [
  { id: "all", title: L("Everything", "Tudo"), reads: null,
    note: L("No role selected: the whole map.", "Nenhum papel escolhido: o mapa inteiro.") },
  { id: "soc", title: L("SOC analyst", "Analista de SOC"), reads: ["idx-identity", "idx-cloud", "idx-host", "idx-network", "lake-curated"],
    note: L("Reads every hot index and the curated lake. PII fields are masked; the raw lake is off limits.",
      "Lê todos os índices quentes e o lake curado. Campos de PII vêm mascarados; o lake bruto fica de fora.") },
  { id: "ir", title: L("Incident responder", "Resposta a incidentes"), reads: ["idx-identity", "idx-cloud", "idx-host", "idx-network", "lake-curated", "lake-raw"],
    note: L("Everything, including the raw lake, and unmasked fields, through a time-boxed elevation that is itself logged.",
      "Tudo, inclusive o lake bruto e campos sem máscara, por uma elevação com prazo que também é logada.") },
  { id: "app", title: L("App team", "Time de app"), reads: ["idx-host"],
    note: L("Only its own services in the host & app index, filtered by document-level security on the team field.",
      "Só os próprios serviços no índice de hosts e apps, filtrados por segurança de documento no campo do time.") },
  { id: "audit", title: L("Auditor", "Auditoria"), reads: ["idx-identity", "idx-cloud", "lake-curated"],
    note: L("Identity and cloud activity, read only, with the long history in the curated lake.",
      "Atividade de identidade e nuvem, só leitura, com o histórico longo no lake curado.") },
]

// "Follow one event": a console login without MFA, stage by stage.
// Example values only: account 111122223333 and 203.0.113.0/24 are reserved for documentation.
export const TRACE = [
  { node: "src-cloud", title: L("The event happens", "O evento acontece"),
    note: L("Someone signs in to the AWS console as an IAM user, without MFA. CloudTrail records it.",
      "Alguém entra no console da AWS como usuário IAM, sem MFA. O CloudTrail registra."),
    sample: `{
  "eventTime": "2026-12-18T23:41:07Z",
  "eventSource": "signin.amazonaws.com",
  "eventName": "ConsoleLogin",
  "userIdentity": { "type": "IAMUser", "userName": "ana",
    "arn": "arn:aws:iam::111122223333:user/ana" },
  "sourceIPAddress": "203.0.113.24",
  "responseElements": { "ConsoleLogin": "Success" },
  "additionalEventData": { "MFAUsed": "No" }
}` },
  { node: "col-s3", title: L("It lands in S3", "Ele chega no S3"),
    note: L("CloudTrail writes a gzipped file with a batch of records to the log-archive bucket. S3 announces the new object.",
      "O CloudTrail grava um arquivo gzip com um lote de registros no bucket de log-archive. O S3 anuncia o objeto novo."),
    sample: `s3://org-log-archive/AWSLogs/o-example/111122223333/
  CloudTrail/us-east-1/2026/12/18/
  111122223333_CloudTrail_us-east-1_20261218T2345Z_x1.json.gz` },
  { node: "msg-queue", title: L("A pointer waits in the queue", "Um ponteiro espera na fila"),
    note: L("The queue holds a reference to the object, not the data. A worker takes it, reads the file and splits the records.",
      "A fila guarda uma referência ao objeto, não o dado. Um worker pega, lê o arquivo e separa os registros."),
    sample: `{
  "eventName": "ObjectCreated:Put",
  "s3": { "bucket": { "name": "org-log-archive" },
          "object": { "key": "AWSLogs/.../x1.json.gz", "size": 18342 } }
}` },
  { node: "etl-parse", title: L("Parsed", "Parseado"),
    note: L("One record out of the batch, with a real timestamp and the ingest time beside it.",
      "Um registro do lote, com timestamp de verdade e a hora de ingestão ao lado."),
    sample: `{
  "@timestamp": "2026-12-18T23:41:07Z",
  "ingested_at": "2026-12-18T23:46:52Z",
  "source": "aws.cloudtrail",
  "parser": "cloudtrail@3.2.0",
  "record": { "eventName": "ConsoleLogin", ... }
}` },
  { node: "etl-normalize", title: L("Normalized to OCSF", "Normalizado em OCSF"),
    note: L("It becomes an Authentication event (class 3002). An Okta or Linux login would look the same.",
      "Vira um evento de Authentication (classe 3002). Um login no Okta ou no Linux teria a mesma cara."),
    sample: `{
  "class_uid": 3002, "activity_id": 1,
  "time": 1797637267000,
  "user": { "name": "ana", "uid": "arn:aws:iam::111122223333:user/ana" },
  "src_endpoint": { "ip": "203.0.113.24" },
  "status": "Success", "is_mfa": false,
  "cloud": { "provider": "AWS", "account": { "uid": "111122223333" } }
}` },
  { node: "etl-clean", title: L("Cleaned and masked", "Limpo e mascarado"),
    note: L("Empty fields are gone, the user agent is reduced to what matters, and the email is tokenized for analysts without PII access.",
      "Campos vazios somem, o user agent é reduzido ao que importa e o e-mail é tokenizado para quem não tem acesso a PII."),
    sample: `- removed: 14 empty fields, raw userAgent (312 bytes)
+ "http_request": { "user_agent": { "browser": "Firefox", "os": "macOS" } }
+ "user": { "email_token": "tok_9f2c…" }` },
  { node: "etl-filter", title: L("Kept, and routed", "Mantido e roteado"),
    note: L("Authentication events always reach the index. A routine read-only call from a known role would go to the lake only.",
      "Eventos de autenticação sempre chegam ao índice. Uma leitura rotineira de um papel conhecido iria só para o lake."),
    sample: `rule auth-always-index   → index: identity, cloud · lake
rule ro-known-roles      → (not matched) lake only
rule drop-health-checks  → (not matched) dropped` },
  { node: "etl-enrich", title: L("Enriched", "Enriquecido"),
    note: L("The context an analyst would look up: who ana is, where the IP is, whether it is known bad.",
      "O contexto que o analista buscaria: quem é a ana, onde fica o IP, se ele é conhecido por coisa ruim."),
    sample: `+ "enrichments": {
    "idp":  { "department": "platform", "is_admin": true, "manager": "…" },
    "geo":  { "country": "example", "asn": 64500 },
    "ti":   { "ip_listed": false },
    "owner_team": "platform-team"
  }` },
  { node: "idx-identity", title: L("Indexed, with readers", "Indexado, com leitores"),
    note: L("Written to the identity index of the day. Only roles allowed on identity-* can see it.",
      "Gravado no índice de identidade do dia. Só papéis com permissão em identity-* conseguem ver."),
    sample: `PUT identity-2026.12.18/_doc/3002-ana-1797637267000
readers: soc-analyst, incident-responder, auditor
masked for soc-analyst: user.email` },
  { node: "lake-curated", title: L("Kept in the lake", "Guardado no lake"),
    note: L("The same event in the curated lake, partitioned so a question about one day reads one day.",
      "O mesmo evento no lake curado, particionado para uma pergunta sobre um dia ler só um dia."),
    sample: `s3://security-lake/ocsf/class=authentication/
  account=111122223333/region=us-east-1/dt=2026-12-18/part-00017.parquet` },
  { node: "next-detection", title: L("Handed to detection", "Entregue para a detecção"),
    note: L("Ingestion ends here. A rule on the next map reads the normalized event and emits a signal like this one, an OCSF Detection Finding with the context already in it, ready for triage.",
      "A ingestão termina aqui. Uma regra do próximo mapa lê o evento normalizado e emite um sinal como este, um Detection Finding do OCSF com o contexto já dentro, pronto para a triagem."),
    sample: `{
  "class_uid": 2004, "class_name": "Detection Finding",
  "finding_info": { "title": "Console login by an admin without MFA",
    "uid": "console-login-admin-without-mfa:ana:1797637267000",
    "analytic": { "name": "console-login-admin-without-mfa" } },
  "severity_id": 4,
  "resources": [{ "type": "AWS::IAM::User", "uid": "arn:aws:iam::111122223333:user/ana" }],
  "evidences": [{ "src_endpoint": { "ip": "203.0.113.24" } }],
  "unmapped": { "owner_team": "platform-team", "route": "soc-queue" }
}` },
]

// What each stage is about: shown when you zoom into it.
export const STAGE_INTROS = {
  sources: L("Everything starts with knowing what you have: every system that writes security-relevant events, who owns it and how long the vendor keeps it.",
    "Tudo começa por saber o que você tem: todo sistema que escreve eventos relevantes para segurança, quem é o dono e por quanto tempo o fornecedor guarda."),
  collect: L("Getting events out of each source and into your pipeline, reliably. Push when the source can send, pull when it writes somewhere you can read.",
    "Tirar os eventos de cada fonte e colocar na sua pipeline, de forma confiável. Push quando a fonte consegue enviar, pull quando ela grava num lugar que você lê."),
  messaging: L("A buffer between collection and processing, so a slow consumer never loses events at the edge and a bad deploy can be replayed.",
    "Um buffer entre coleta e processamento, para um consumidor lento nunca perder evento na ponta e um deploy ruim poder ser reprocessado."),
  etl: L("Where raw bytes become useful events: parsed, mapped to one schema, cleaned, routed by value and enriched with the context an analyst needs.",
    "Onde bytes crus viram eventos úteis: parseados, mapeados num schema único, limpos, roteados pelo valor e enriquecidos com o contexto que o analista precisa."),
  store: L("Where events land: hot indexes per domain for fast search, a raw and a curated lake for the long tail, and access control on every read.",
    "Onde os eventos chegam: índices quentes por domínio para busca rápida, um lake bruto e um curado para o histórico, e controle de acesso em toda leitura."),
  use: L("Where ingestion hands over: search and federated queries, and the next maps of the process, detection engineering and triage.",
    "Onde a ingestão entrega: busca e consultas federadas, e os próximos mapas do processo, engenharia de detecção e triagem."),
  cross: L("What keeps the whole pipeline honest: security, health and silence alerts, log contracts and the cost of keeping it all.",
    "O que mantém a pipeline inteira honesta: segurança, alertas de saúde e silêncio, contratos de log e o custo de guardar tudo."),
}

// The maps of the whole process, in order. The ready ones are on this page; the others are planned.
export const MAPS = [
  { id: "ingestion", ready: true, title: L("Log ingestion & telemetry", "Ingestão de logs e telemetria") },
  // Maps inside a box of another map: reached through its door, listed under their parent.
  { id: "queue", ready: true, parent: "ingestion", title: L("Inside the queue", "Dentro da fila") },
  { id: "stream", ready: true, parent: "ingestion", title: L("Inside the stream", "Dentro do stream") },
  { id: "detection", ready: true, title: L("Detection & hunting", "Detecção e hunting") },
  { id: "triage", ready: true, title: L("Triage", "Triagem") },
  { id: "response", ready: true, title: L("Incident response", "Resposta a incidentes") },
]

// Further reading: public, vendor-neutral where possible.
export const REFS = {
  "nist-800-92": { title: "NIST SP 800-92r1 (draft): Cybersecurity Log Management Planning Guide", url: "https://csrc.nist.gov/pubs/sp/800/92/r1/ipd" },
  "owasp-logging": { title: "OWASP Logging Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" },
  "cis-8": { title: "CIS Controls v8, Control 8: Audit Log Management", url: "https://controls-assessment-specification.readthedocs.io/en/stable/control-8/" },
  "aws-log-archive": { title: "AWS Security Reference Architecture: Log Archive account", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture/log-archive.html" },
  "aws-sec04": { title: "AWS Well-Architected SEC04-BP02: capture logs in standardized locations", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_detect_investigate_events_logs.html" },
  "cloudtrail-org": { title: "AWS CloudTrail: creating a trail for an organization", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html" },
  "s3-events": { title: "Amazon S3 event notifications", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html" },
  "sqs-dlq": { title: "Amazon SQS dead-letter queues", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html" },
  "otel-collector": { title: "OpenTelemetry Collector", url: "https://opentelemetry.io/docs/collector/" },
  "ocsf": { title: "Open Cybersecurity Schema Framework (OCSF) schema", url: "https://schema.ocsf.io/" },
  "security-lake-ocsf": { title: "Amazon Security Lake: OCSF in Security Lake", url: "https://docs.aws.amazon.com/security-lake/latest/userguide/open-cybersecurity-schema-framework.html" },
  "opensearch-fgac": { title: "Amazon OpenSearch Service: fine-grained access control", url: "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/fgac.html" },
  "opensearch-direct-query": { title: "Amazon OpenSearch Service: direct queries on S3 and Security Lake", url: "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/direct-query.html" },
}

/*
 * Links to the blog. `topics` are blog tags: as soon as a post carries one,
 * it shows on that box (tag a post "enrichment" and it appears on Enrich).
 * `posts` are slugs of posts that already talk about the box. `refs` are
 * keys of REFS.
 */
const LINKS = {
  "src-cloud": { topics: ["cloud-logging"], refs: ["cloudtrail-org", "aws-log-archive"], tools: ["cloudtrail", "config"] },
  "src-network": { topics: ["network-logging"], tools: ["vpcflow", "waf", "r53", "zeek", "suricata"] },
  "src-endpoint": { topics: ["endpoint-telemetry"], tools: ["sysmon", "osquery", "wazuh"] },
  "src-apps": { topics: ["application-logging"], refs: ["owasp-logging"], tools: ["eks", "kubernetes", "otel"] },
  "src-saas": { topics: ["saas-logging"], tools: ["okta", "m365", "githubaudit"] },
  "col-s3": { topics: ["log-collection"], refs: ["s3-events"], tools: ["s3", "sqs", "lambda", "vector"] },
  "col-agent": { topics: ["log-collection"], refs: ["otel-collector"], tools: ["fluentbit", "vector", "otelcol"] },
  "col-http": { topics: ["log-collection"], tools: ["apigw", "firehose", "splunkhec"] },
  "col-api": { topics: ["log-collection"], tools: ["lambda", "scheduler"] },
  "msg-queue": { topics: ["streaming"], refs: ["sqs-dlq"], tools: ["sqs"] },
  "msg-stream": { topics: ["streaming"], tools: ["kinesis", "msk", "kafka", "redpanda"] },
  "etl-parse": { topics: ["parsing"], tools: ["logstash", "vector", "cribl", "fluentbit"] },
  "etl-normalize": { topics: ["normalization", "ocsf"], posts: ["finding-duplicate-alerts-with-minhash"], refs: ["ocsf", "security-lake-ocsf"], tools: ["ocsf", "ecs", "securitylake", "tenzir"] },
  "etl-clean": { topics: ["data-quality"], refs: ["owasp-logging"], tools: ["vector", "cribl"] },
  "etl-filter": { topics: ["log-filtering"], tools: ["cribl", "vector", "firehose", "substation"] },
  "etl-enrich": { topics: ["enrichment"], posts: ["anatomy-of-an-agentic-triage-pipeline"], tools: ["dynamodb", "maxmind", "misp", "opencti"] },
  "idx-identity": { topics: ["siem"], tools: ["opensearch", "elasticsearch"] },
  "idx-cloud": { topics: ["siem"], tools: ["opensearch", "elasticsearch"] },
  "idx-host": { topics: ["siem"], tools: ["opensearch", "elasticsearch"] },
  "idx-network": { topics: ["siem"], tools: ["opensearch", "elasticsearch"] },
  "lake-curated": { topics: ["data-lake"], refs: ["security-lake-ocsf"], tools: ["securitylake", "iceberg", "glue", "matano"] },
  "lake-raw": { topics: ["data-lake"], refs: ["aws-log-archive"], tools: ["s3", "objectlock"] },
  "rbac": { topics: ["access-control"], refs: ["opensearch-fgac"], tools: ["iam", "lakeformation", "opensearch"] },
  "x-security": { topics: ["cloud-security"], refs: ["aws-sec04"], tools: ["kms", "iam", "privatelink"] },
  "x-observe": { topics: ["observability"], refs: ["cis-8"], tools: ["cloudwatch", "prometheus", "grafana"] },
  "x-schema": { topics: ["detection-as-code"], posts: ["detection-as-code-from-scratch"], tools: ["ocsfvalidator", "gx"] },
  "x-cost": { topics: ["log-retention"], refs: ["nist-800-92"], tools: ["tiering", "ism"] },
  "use-search": { tools: ["opensearch", "athena", "trino", "grafana"] },
  "next-detection": { tools: ["sigma"] },
}
withLinks(NODES, LINKS)

// "Why this choice": the decision behind a box, and when you would pick something else.
const WHY = {
  "col-s3": L("Pull, because the source already writes durable files to S3. Pushing the same data again would pay twice and add a second place to lose it. S3 events plus a queue turn \"a file landed\" into work items, so readers scale with the backlog and nothing is polled.",
    "Pull, porque a fonte já grava arquivos duráveis no S3. Enviar os mesmos dados de novo seria pagar duas vezes e criar mais um lugar para perder. Eventos do S3 mais uma fila transformam \"chegou um arquivo\" em itens de trabalho, e os leitores escalam com o backlog sem ficar fazendo polling."),
  "col-agent": L("Push with an agent when the data lives on a host and nobody else stores it. The agent buffers on disk, so a network blip or a slow pipeline costs a delay, not lost events. Prefer one agent per host for every log, not one per tool.",
    "Push com agente quando o dado vive no host e ninguém mais o guarda. O agente faz buffer em disco, então uma oscilação de rede ou uma pipeline lenta custa atraso, não eventos perdidos. Prefira um agente por host para todos os logs, não um por ferramenta."),
  "col-http": L("Webhooks when the vendor can push: near real time and no polling quota. The endpoint only authenticates and writes to the stream, so a burst never waits on parsing.",
    "Webhooks quando o fornecedor consegue enviar: quase tempo real e sem gastar cota de polling. O endpoint só autentica e grava no stream, então um pico nunca espera pelo parsing."),
  "col-api": L("API polling only when there is no push: it is late by its interval and limited by quotas. A checkpoint (the last cursor or timestamp read) is what makes it safe to restart without gaps or duplicates.",
    "Polling de API só quando não existe push: chega atrasado pelo intervalo e é limitado por cotas. O checkpoint (o último cursor ou horário lido) é o que permite reiniciar sem buracos nem duplicados."),
  "msg-queue": L("A queue carries work, not the logs. Each SQS message says \"this S3 file is ready\"; one worker takes it, deletes it when done, and after a few failed tries it lands in the dead-letter queue to be looked at. Use a queue when the data already sits durably somewhere (here, S3) and you only need to share the work and retry it. It does not keep a message after it is processed, does not promise order and allows one reader per message, which is exactly what work items need.",
    "Uma fila carrega trabalho, não os logs. Cada mensagem no SQS diz \"este arquivo do S3 está pronto\"; um worker pega, apaga quando termina, e depois de algumas falhas ela vai para a dead-letter queue para alguém olhar. Use fila quando o dado já está guardado de forma durável em outro lugar (aqui, no S3) e você só precisa dividir o trabalho e tentar de novo. Ela não guarda a mensagem depois de processada, não garante ordem e entrega cada mensagem a um leitor só, que é exatamente o que item de trabalho precisa."),
  "msg-stream": L("A stream carries the events themselves, when nothing else stores them (agent and webhook pushes). Unlike a queue it keeps every event for its retention (days), keeps order per key (host, user), and lets several readers go at their own pace: the ETL, the raw copy to the lake, real-time rules. After a bad ETL deploy you rewind and reprocess. SQS would hand each event to one consumer and forget it: no replay, no second reader.",
    "Um stream carrega os próprios eventos, quando nada mais os guarda (push de agentes e webhooks). Diferente da fila, ele mantém cada evento pela retenção (dias), mantém a ordem por chave (host, usuário) e deixa vários leitores irem no próprio ritmo: o ETL, a cópia bruta para o lake, regras em tempo real. Depois de um deploy ruim do ETL, você volta no tempo e reprocessa. O SQS entregaria cada evento a um consumidor e esqueceria: sem replay, sem segundo leitor."),
  "etl-normalize": L("One schema so a rule, a dashboard or a hunt is written once and covers every source of that kind of event. OCSF because it is open and vendor-neutral, and AWS Security Lake and many tools speak it; ECS is the pick if your stack is Elastic.",
    "Um schema único para uma regra, um dashboard ou um hunt ser escrito uma vez e cobrir toda fonte daquele tipo de evento. OCSF por ser aberto e neutro, e porque o Security Lake da AWS e muitas ferramentas falam ele; ECS é a escolha se a sua stack é Elastic."),
  "etl-filter": L("Route instead of delete: the hot index is expensive per GB and the lake is cheap, so low-value events go to the lake only. Nothing is lost, it is just slower to search.",
    "Rotear em vez de apagar: o índice quente é caro por GB e o lake é barato, então eventos de pouco valor vão só para o lake. Nada se perde, só fica mais lento de buscar."),
  "etl-enrich": L("At ingest, not at query time, because context changes: the owner, the role and the IP reputation of that moment are what an investigation months later needs. Lookups come from caches so enrichment never waits on a slow API.",
    "Na ingestão, não na consulta, porque o contexto muda: o dono, o papel e a reputação do IP daquele momento são o que uma investigação meses depois precisa. Os lookups vêm de cache para o enriquecimento nunca esperar uma API lenta."),
  "idx-identity": L("One index per domain, not one big index: each gets its own readers, retention and field mappings, and a noisy source cannot slow everyone's searches.",
    "Um índice por domínio, não um índice gigante: cada um tem seus leitores, retenção e mapeamento de campos, e uma fonte barulhenta não deixa a busca de todo mundo lenta."),
  "lake-raw": L("Keep the raw copy because parsers have bugs and schemas change: with the original bytes, immutable, you can rebuild every index and prove what was received.",
    "Guarde a cópia bruta porque parsers têm bugs e schemas mudam: com os bytes originais, imutáveis, dá para reconstruir todo índice e provar o que foi recebido."),
  "lake-curated": L("Indexes are fast but expensive, so they keep weeks; the lake keeps years at a fraction of the cost in an open table format, and federated queries reach it when an investigation goes further back.",
    "Índices são rápidos mas caros, por isso guardam semanas; o lake guarda anos por uma fração do custo, num formato de tabela aberto, e consultas federadas chegam nele quando a investigação volta mais no tempo."),
  "rbac": L("Logs hold credentials, personal data and evidence. Access is decided per index and per field, at read time, so the same data can serve the SOC, app teams and auditors without copies.",
    "Logs guardam credenciais, dados pessoais e evidências. O acesso é decidido por índice e por campo, na hora da leitura, para os mesmos dados servirem SOC, times de app e auditoria sem cópias."),
  "use-search": L("Hot indexes answer in seconds for the last weeks; federated search reaches the lake for the rest. Same schema on both sides, so a query moves between them unchanged.",
    "Os índices quentes respondem em segundos para as últimas semanas; a busca federada alcança o lake para o resto. Mesmo schema dos dois lados, então a consulta muda de um para o outro sem alteração."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

// The whole checklist, short: the page's cheat sheet header.
export const GOLDEN_RULES = L(
  ["Land raw first, immutable: everything after it can be replayed.",
    "Put a stream or queue between collection and processing.",
    "One schema for every source, and detections written on it.",
    "Route instead of drop: the lake is the cheap place for low-value logs.",
    "One index per domain, each with its own readers and retention.",
    "Every read goes through a role from the identity provider.",
    "Measure the pipeline: volume, delay and failures per source, and alert when a source goes silent.",
    "Every source has a log contract, and watchers check live traffic against it.",
    "Parsers, filters and mappings are code, with tests."],
  ["Grave o bruto primeiro, imutável: tudo depois dele pode ser reprocessado.",
    "Coloque um stream ou fila entre a coleta e o processamento.",
    "Um schema para todas as fontes, e as detecções escritas sobre ele.",
    "Roteie em vez de apagar: o lake é o lugar barato para log de pouco valor.",
    "Um índice por domínio, cada um com leitores e retenção próprios.",
    "Toda leitura passa por um papel vindo do provedor de identidade.",
    "Meça a pipeline: volume, atraso e falhas por fonte, e alerte quando uma fonte ficar em silêncio.",
    "Toda fonte tem um contrato de log, e watchers conferem o tráfego real contra ele.",
    "Parsers, filtros e mapeamentos são código, com testes."])

// The ingestion map, with its helpers; the named exports below keep the old names.
export const INGESTION = makeMap({
  id: "ingestion", VIEW, STAGES, NODES, EDGES, STAGE_INTROS,
  alias: { access: "store" }, level: ["rbac"], zoomHeight: 595, cross: { y: 588, h: 128 },
  // The shaded ETL zone and the line above the cross-cutting strip.
  zone: { x: 626, y: 66, w: 190, h: 484 }, divider: 600,
  SOURCES, ROLES, TRACE,
})
export const { nodeById, stageOf, STOPS, zoomBox, edgePath, neighbours } = INGESTION
export { pick, blogLinks }

// Nodes and edges on a source's path.
export function pathOf(sourceId) {
  const source = SOURCES.find(s => s.id === sourceId)
  if (!source) return null
  const nodes = new Set(source.path)
  const edges = new Set(EDGES.filter(e => nodes.has(e.from) && nodes.has(e.to)).map(e => `${e.from}>${e.to}`))
  return { nodes, edges }
}
