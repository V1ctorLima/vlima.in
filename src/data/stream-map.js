// Inside the stream: the map behind the "Event stream" box of the ingestion map
// (src/data/log-pipeline.js). It shows how pushed events are split into shards, kept for
// days and read by several consumers at their own pace, and how a consumer can rewind.
// Same shape as the other maps, checked by the same unit tests.
import { L, makeMap, withLinks } from "./maps.js"

export const VIEW = { w: 1100, h: 630 }

export const STAGES = [
  { id: "s-produce", tone: "teal", x: 16, w: 200, title: L("Producers", "Produtores"), sub: L("agents and collectors push", "agentes e coletores enviam") },
  { id: "s-shards", tone: "violet", x: 266, w: 220, title: L("Shards", "Shards"), sub: L("split by key, ordered", "divididos por chave, em ordem") },
  { id: "s-keep", tone: "blue", x: 536, w: 220, title: L("Retention", "Retenção"), sub: L("days of history", "dias de histórico") },
  { id: "s-read", tone: "orange", x: 806, w: 278, title: L("Consumers", "Consumidores"), sub: L("each at its own pace", "cada um no seu ritmo") },
]

export const NODES = [
  // Producers
  {
    id: "sp-agents", stage: "s-produce", opens: "ingestion", x: 16, y: 60, w: 200, h: 110,
    title: L("Agents & collectors", "Agentes e coletores"), tech: L("PutRecords in batches", "PutRecords em lote"),
    summary: L("Where this map starts: host agents and API collectors push events, which exist nowhere else yet. Its door leads back to the ingestion map.",
      "Onde este mapa começa: agentes nos hosts e coletores de API enviam eventos, que ainda não existem em nenhum outro lugar. A porta dele volta para o mapa de ingestão."),
    practices: L(
      ["Send in batches (PutRecords, up to 500 records) and compress large payloads.",
        "Buffer on disk at the agent, so a network blip does not lose events."],
      ["Envie em lotes (PutRecords, até 500 registros) e comprima payloads grandes.",
        "Faça buffer em disco no agente, para uma oscilação de rede não perder eventos."]),
    pitfall: L("One PutRecord call per event: throttled at the first burst, and a bill per request.",
      "Uma chamada PutRecord por evento: limitada no primeiro pico, e uma cobrança por requisição."),
  },
  {
    id: "sp-key", stage: "s-produce", x: 16, y: 210, w: 200, h: 96,
    title: L("Partition key", "Chave de partição"), tech: L("host · account · tenant", "host · conta · tenant"),
    summary: L("Every record carries a key, and the key picks its shard. Events with the same key stay in order.",
      "Todo registro leva uma chave, e a chave escolhe o shard. Eventos com a mesma chave ficam em ordem."),
    practices: L(
      ["Key by what must stay in order: the host for endpoint events, the account for cloud events.",
        "Pick a key with many values, so load spreads over the shards."],
      ["Use como chave o que precisa ficar em ordem: o host para eventos de endpoint, a conta para eventos de nuvem.",
        "Escolha uma chave com muitos valores, para a carga se espalhar pelos shards."]),
    pitfall: L("A constant key (\"logs\"): every event lands on one shard, and the rest of the stream sits idle.",
      "Uma chave constante (\"logs\"): todo evento cai num shard só, e o resto do stream fica parado."),
  },
  {
    id: "sp-retry", stage: "s-produce", x: 16, y: 350, w: 200, h: 96,
    title: L("Retry with backoff", "Retentar com backoff"), tech: L("throughput exceeded", "vazão excedida"),
    summary: L("A busy shard refuses part of a batch. The producer resends only the failed records, waiting a little longer each time.",
      "Um shard ocupado recusa parte de um lote. O produtor reenvia só os registros que falharam, esperando um pouco mais a cada vez."),
    practices: L(
      ["Check FailedRecordCount on every batch and resend those records.",
        "Use exponential backoff with jitter, and alarm on sustained throttling."],
      ["Confira o FailedRecordCount de todo lote e reenvie aqueles registros.",
        "Use backoff exponencial com jitter, e alarme para limitação constante."]),
    pitfall: L("Ignoring the partial failure of PutRecords: the call succeeds, and some events are quietly gone.",
      "Ignorar a falha parcial do PutRecords: a chamada dá certo, e alguns eventos somem em silêncio."),
  },
  // Shards
  {
    id: "ss-shards", stage: "s-shards", x: 266, y: 60, w: 220, h: 110,
    title: L("Shards", "Shards"), tech: L("1 MB/s in per shard", "1 MB/s de entrada por shard"),
    summary: L("The stream is split into shards (partitions in Kafka). Each takes a fixed amount of writes and reads; more shards, more throughput.",
      "O stream é dividido em shards (partições, no Kafka). Cada um aceita uma quantidade fixa de escrita e leitura; mais shards, mais vazão."),
    practices: L(
      ["Start in on-demand mode until you know your volume.",
        "Size for the peak hour, not the daily average."],
      ["Comece no modo sob demanda até conhecer o seu volume.",
        "Dimensione pela hora de pico, não pela média do dia."]),
    pitfall: L("Sizing for the average: the Monday-morning login storm throttles exactly when you need the logs.",
      "Dimensionar pela média: a onda de logins da segunda de manhã limita exatamente quando você precisa dos logs."),
  },
  {
    id: "ss-order", stage: "s-shards", x: 266, y: 210, w: 220, h: 96,
    title: L("Order per key", "Ordem por chave"), tech: L("same key → same shard", "mesma chave → mesmo shard"),
    summary: L("Inside a shard, records keep the order they were written in. Across shards there is no order, and none is needed.",
      "Dentro de um shard, os registros mantêm a ordem em que foram gravados. Entre shards não há ordem, e não é preciso."),
    practices: L(
      ["Rely on order only for one key: a host's process tree, a user's session.",
        "Still sort by the event's own timestamp when you correlate across sources."],
      ["Conte com a ordem só para uma chave: a árvore de processos de um host, a sessão de um usuário.",
        "Ainda assim ordene pelo timestamp do evento ao correlacionar fontes diferentes."]),
    pitfall: L("Expecting global order across the stream, and building a rule that breaks when shards are added.",
      "Esperar ordem global no stream, e montar uma regra que quebra quando shards são adicionados."),
  },
  {
    id: "ss-hot", stage: "s-shards", x: 266, y: 350, w: 220, h: 96,
    title: L("Hot shard", "Shard quente"), tech: L("one noisy key", "uma chave barulhenta"),
    summary: L("One key far louder than the rest (a chatty host, a big account) saturates its shard while the others idle.",
      "Uma chave muito mais barulhenta que as outras (um host falante, uma conta grande) satura o seu shard enquanto os outros ficam parados."),
    practices: L(
      ["Watch per-shard metrics, not just the stream total.",
        "Add a suffix to a hot key to spread it, if its order does not matter."],
      ["Acompanhe as métricas por shard, não só o total do stream.",
        "Adicione um sufixo a uma chave quente para espalhar, se a ordem dela não importar."]),
    pitfall: L("Adding shards to fix a hot key: the key still hashes to one shard, and the bill goes up.",
      "Adicionar shards para resolver uma chave quente: a chave continua caindo num shard só, e a conta sobe."),
  },
  // Retention
  {
    id: "sk-retention", stage: "s-keep", x: 536, y: 60, w: 220, h: 110,
    title: L("Retention", "Retenção"), tech: L("24 h default · up to 365 d", "24 h padrão · até 365 d"),
    summary: L("Records stay in the stream for the retention period whether anyone read them or not. Reading does not remove them.",
      "Os registros ficam no stream durante a retenção, tenha alguém lido ou não. Ler não os remove."),
    practices: L(
      ["Keep at least 7 days: longer than a holiday weekend plus the time to fix a bad deploy.",
        "Copy everything to the lake too; the stream is not the archive."],
      ["Guarde pelo menos 7 dias: mais que um feriado prolongado somado ao tempo de corrigir um deploy ruim.",
        "Copie tudo para o lake também; o stream não é o arquivo."]),
    pitfall: L("The 24-hour default and an ETL bug found on Monday: Saturday's events are already gone.",
      "O padrão de 24 horas e um bug no ETL descoberto na segunda: os eventos de sábado já se foram."),
  },
  {
    id: "sk-replay", stage: "s-keep", x: 536, y: 210, w: 220, h: 96,
    title: L("Replay", "Replay"), tech: L("AT_TIMESTAMP", "AT_TIMESTAMP"),
    summary: L("A consumer can start reading from any point in the retention: after a bad parser deploy, rewind to before it and process again.",
      "Um consumidor pode começar a ler de qualquer ponto da retenção: depois de um deploy ruim do parser, volte para antes dele e processe de novo."),
    practices: L(
      ["Make the ETL idempotent first, so a replay does not duplicate events.",
        "Write down how to replay in the runbook, and try it once before you need it."],
      ["Torne o ETL idempotente antes, para um replay não duplicar eventos.",
        "Escreva como fazer o replay no runbook, e teste uma vez antes de precisar."]),
    pitfall: L("Replaying into an ETL that appends blindly: every event of the window appears twice in the index.",
      "Fazer replay num ETL que só acrescenta: todo evento da janela aparece duas vezes no índice."),
  },
  {
    id: "sk-checkpoint", stage: "s-keep", x: 536, y: 350, w: 220, h: 96,
    title: L("Checkpoints", "Checkpoints"), tech: L("where each reader is", "onde cada leitor está"),
    summary: L("Each consumer stores its own position in the stream. That is how readers go at different speeds without stepping on each other.",
      "Cada consumidor guarda a própria posição no stream. É assim que leitores andam em velocidades diferentes sem atrapalhar uns aos outros."),
    practices: L(
      ["Checkpoint after the records are safely written, never before.",
        "Give every consumer its own application name and lease table."],
      ["Faça o checkpoint depois de os registros estarem gravados, nunca antes.",
        "Dê a cada consumidor o próprio nome de aplicação e a própria tabela de lease."]),
    pitfall: L("Two consumers sharing one checkpoint table: each skips what the other read.",
      "Dois consumidores dividindo uma tabela de checkpoint: cada um pula o que o outro leu."),
  },
  // Consumers
  {
    id: "sr-etl", stage: "s-read", x: 806, y: 60, w: 278, h: 96,
    title: L("ETL consumer", "Consumidor de ETL"), tech: L("Lambda · Flink", "Lambda · Flink"),
    summary: L("Parses, normalizes and enriches the events, then sends them to the indexes. The main reader of the stream.",
      "Processa, normaliza e enriquece os eventos, e envia para os índices. O leitor principal do stream."),
    practices: L(
      ["Use a bisect-on-error and an on-failure destination, so one bad record does not stall a shard.",
        "Alarm on its iterator age, not on errors alone."],
      ["Use bisect-on-error e um destino de falha, para um registro ruim não travar um shard.",
        "Alarme pela idade do iterador dele, não só por erros."]),
    pitfall: L("A poison record retried forever: the whole shard stops behind it, and lag climbs for hours.",
      "Um registro envenenado tentado para sempre: o shard inteiro para atrás dele, e o atraso sobe por horas."),
  },
  {
    id: "sr-raw", stage: "s-read", x: 806, y: 190, w: 278, h: 96,
    title: L("Raw copy to the lake", "Cópia bruta no lake"), tech: L("Firehose → S3", "Firehose → S3"),
    summary: L("A second reader that does nothing but write every event, untouched, to the lake: the copy you replay from after the stream forgets.",
      "Um segundo leitor que só grava todo evento, intocado, no lake: a cópia de onde você reprocessa depois que o stream esquece."),
    practices: L(
      ["Batch into large compressed files (Parquet, or gzip JSON).",
        "Partition by date and source, so a replay reads only what it needs."],
      ["Agrupe em arquivos grandes e comprimidos (Parquet, ou JSON com gzip).",
        "Particione por data e fonte, para um replay ler só o que precisa."]),
    pitfall: L("Taking the raw copy after the ETL: when the parser drops a field, the original is lost too.",
      "Fazer a cópia bruta depois do ETL: quando o parser perde um campo, o original se perde junto."),
  },
  {
    id: "sr-second", stage: "s-read", x: 806, y: 330, w: 278, h: 110,
    title: L("Another reader", "Outro leitor"), tech: L("enhanced fan-out · 2 MB/s", "enhanced fan-out · 2 MB/s"),
    summary: L("Real-time rules, UEBA or a data team read the same events without slowing the ETL down: each gets its own read pipe.",
      "Regras em tempo real, UEBA ou um time de dados leem os mesmos eventos sem atrasar o ETL: cada um ganha o próprio cano de leitura."),
    practices: L(
      ["Use enhanced fan-out when more than two consumers read one stream.",
        "Give each reader only the permissions to read, never to write."],
      ["Use enhanced fan-out quando mais de dois consumidores leem um stream.",
        "Dê a cada leitor só permissão de leitura, nunca de escrita."]),
    pitfall: L("Five readers on shared throughput: each polls the same 2 MB/s, and all of them fall behind.",
      "Cinco leitores na vazão compartilhada: todos disputam os mesmos 2 MB/s, e todos ficam para trás."),
  },
  // Across the stream
  {
    id: "sx-vs", stage: "cross", opens: "queue", x: 16, y: 540, w: 340, h: 70,
    title: L("Stream or queue?", "Stream ou fila?"), tech: L("open the queue map ↘", "abrir o mapa da fila ↘"),
    summary: L("The stream fits because these events exist nowhere else and several systems want them. For files already safe in S3, the queue next door is simpler.",
      "O stream serve porque estes eventos não existem em outro lugar e vários sistemas querem ler. Para arquivos já seguros no S3, a fila ao lado é mais simples."),
    practices: L(
      ["Stream: the data itself, kept for days, many readers, order per key.",
        "Queue: a pointer to data stored elsewhere, one worker per item."],
      ["Stream: o próprio dado, guardado por dias, muitos leitores, ordem por chave.",
        "Fila: um ponteiro para um dado guardado em outro lugar, um worker por item."]),
    pitfall: L("Streaming whole S3 files through Kinesis record by record, to replace a notification that cost nothing.",
      "Passar arquivos inteiros do S3 pelo Kinesis registro a registro, para substituir uma notificação que não custava nada."),
  },
  {
    id: "sx-age", stage: "cross", x: 372, y: 540, w: 340, h: 70,
    title: L("Iterator age", "Idade do iterador"), tech: L("GetRecords.IteratorAgeMilliseconds", "GetRecords.IteratorAgeMilliseconds"),
    summary: L("How old the last record a consumer read is: the stream's lag. When it climbs, detections are looking at the past.",
      "Quão velho é o último registro que um consumidor leu: o atraso do stream. Quando sobe, as detecções estão olhando o passado."),
    practices: L(
      ["Alarm per consumer when it stays above a minute.",
        "Alarm well before it nears the retention: past it, events are lost."],
      ["Alarme por consumidor quando passar de um minuto.",
        "Alarme bem antes de chegar perto da retenção: depois dela, eventos se perdem."]),
    pitfall: L("No alarm on lag: the consumer falls a day behind and the first sign is a detection that fires a day late.",
      "Sem alarme de atraso: o consumidor fica um dia para trás e o primeiro sinal é uma detecção que dispara um dia depois."),
  },
  {
    id: "sx-cost", stage: "cross", x: 728, y: 540, w: 356, h: 70,
    title: L("Cost and capacity", "Custo e capacidade"), tech: L("on-demand vs provisioned", "sob demanda vs provisionado"),
    summary: L("On-demand follows the traffic and costs more per GB; provisioned shards are cheaper when the volume is steady and known.",
      "Sob demanda acompanha o tráfego e custa mais por GB; shards provisionados saem mais baratos quando o volume é estável e conhecido."),
    practices: L(
      ["Move to provisioned once a few months of volume are known.",
        "Longer retention costs extra: match it to how long a fix really takes."],
      ["Mude para provisionado depois de conhecer alguns meses de volume.",
        "Retenção maior custa a mais: ajuste ao tempo que uma correção realmente leva."]),
    pitfall: L("A year of retention on the stream \"just in case\", while the lake already keeps the same events for less.",
      "Um ano de retenção no stream \"por via das dúvidas\", enquanto o lake já guarda os mesmos eventos por menos."),
  },
]

export const EDGES = [
  { from: "sp-agents", to: "sp-key" },
  // Throttled: the producer resends the refused records.
  { from: "sp-agents", to: "sp-retry", kind: "route", route: "M16 140 H8 V398 H16" },
  { from: "sp-agents", to: "ss-shards" },
  { from: "sp-key", to: "ss-order" },
  { from: "ss-shards", to: "ss-order" },
  { from: "ss-order", to: "ss-hot" },
  { from: "ss-shards", to: "sk-retention" },
  { from: "sk-retention", to: "sk-replay" },
  { from: "sk-retention", to: "sr-etl" },
  { from: "sk-retention", to: "sr-raw", kind: "lake" },
  { from: "sk-retention", to: "sr-second" },
  // Rewind: the ETL reads the same window again after a fix.
  { from: "sk-replay", to: "sr-etl", kind: "route" },
  { from: "sr-etl", to: "sk-checkpoint", kind: "route", route: "M806 140 C781 140 781 398 756 398" },
]

export const STAGE_INTROS = {
  "s-produce": L("Agents and collectors push events that exist nowhere else yet, in batches, each with a key that decides where it goes.",
    "Agentes e coletores enviam eventos que ainda não existem em outro lugar, em lotes, cada um com uma chave que decide para onde vai."),
  "s-shards": L("The stream is a set of ordered logs, one per shard. The key keeps related events together and in order.",
    "O stream é um conjunto de logs ordenados, um por shard. A chave mantém eventos relacionados juntos e em ordem."),
  "s-keep": L("Unlike a queue, reading does not delete. Events stay for days, and every reader keeps its own place.",
    "Diferente de uma fila, ler não apaga. Os eventos ficam por dias, e cada leitor guarda o próprio lugar."),
  "s-read": L("Several systems read the same events at their own pace: the ETL, the raw copy to the lake, and whoever comes next.",
    "Vários sistemas leem os mesmos eventos no próprio ritmo: o ETL, a cópia bruta para o lake, e quem vier depois."),
  cross: L("The choices around the stream: when a queue fits better, how to watch the lag, and what capacity costs.",
    "As escolhas em volta do stream: quando uma fila serve melhor, como vigiar o atraso e quanto custa a capacidade."),
}

export const REFS = {
  "kds-concepts": { title: "Amazon Kinesis Data Streams: terminology and concepts", url: "https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html" },
  "kds-efo": { title: "Kinesis Data Streams: enhanced fan-out consumers", url: "https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html" },
  "kds-monitor": { title: "Monitoring Kinesis Data Streams with CloudWatch", url: "https://docs.aws.amazon.com/streams/latest/dev/monitoring-with-cloudwatch.html" },
}

const LINKS = {
  "sp-agents": { topics: ["streaming", "endpoint-telemetry"], tools: ["fluentbit", "vector", "kinesis"] },
  "ss-shards": { topics: ["streaming"], refs: ["kds-concepts"], tools: ["kinesis", "msk", "kafka"] },
  "ss-hot": { tools: ["cloudwatch"] },
  "sk-retention": { tools: ["kinesis"] },
  "sk-checkpoint": { tools: ["dynamodb"] },
  "sr-etl": { tools: ["lambda"] },
  "sr-raw": { tools: ["firehose", "s3"] },
  "sr-second": { refs: ["kds-efo"], tools: ["kinesis"] },
  "sx-vs": { topics: ["streaming"], tools: ["kinesis", "sqs"] },
  "sx-age": { refs: ["kds-monitor"], tools: ["cloudwatch"] },
  "sx-cost": { tools: ["kinesis"] },
}

const WHY = {
  "ss-shards": L("Kinesis here because it is managed and priced per shard-hour or per GB, with no brokers to run. MSK (Kafka) earns its keep when the team already runs Kafka, needs its ecosystem (Connect, ksqlDB) or wants retention measured in weeks for less.",
    "Kinesis aqui porque é gerenciado e cobrado por shard-hora ou por GB, sem brokers para operar. O MSK (Kafka) compensa quando o time já opera Kafka, precisa do ecossistema dele (Connect, ksqlDB) ou quer retenção de semanas por menos."),
  "sk-retention": L("Retention is what makes this a stream and not a queue: the events wait whether or not they were read. Seven days covers a weekend outage plus the time to find and fix a bad ETL deploy; the lake keeps them longer for less.",
    "A retenção é o que faz disto um stream e não uma fila: os eventos esperam tendo sido lidos ou não. Sete dias cobrem uma queda no fim de semana somada ao tempo de achar e corrigir um deploy ruim do ETL; o lake guarda por mais tempo e por menos."),
  "sr-second": L("This box is why a stream and not SQS: in a queue, two consumers split the messages and each sees half. In a stream every reader sees every event, so adding real-time rules or UEBA later changes nothing upstream.",
    "Esta caixa é o motivo de ser um stream e não a SQS: numa fila, dois consumidores dividem as mensagens e cada um vê metade. Num stream todo leitor vê todo evento, então acrescentar regras em tempo real ou UEBA depois não muda nada antes."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

withLinks(NODES, LINKS)

export const STREAM = makeMap({
  id: "stream", VIEW, STAGES, NODES, EDGES, STAGE_INTROS, REFS,
  zoomHeight: 506, cross: { y: 516, h: 114 },
  divider: 516,
})
