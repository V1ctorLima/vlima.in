// Inside the queue: the map behind the "Queue + DLQ" box of the ingestion map
// (src/data/log-pipeline.js). It shows what happens to one "this file is ready" message,
// from the S3 notification to the worker, and where it goes when the work fails.
// Same shape as the other maps, checked by the same unit tests.
import { L, makeMap, withLinks } from "./maps.js"

export const VIEW = { w: 1100, h: 630 }

export const STAGES = [
  { id: "q-arrive", tone: "teal", x: 16, w: 200, title: L("Arrival", "Chegada"), sub: L("a file lands in S3", "um arquivo chega no S3") },
  { id: "q-queue", tone: "violet", x: 266, w: 220, title: L("The queue", "A fila"), sub: L("work items, not logs", "itens de trabalho, não logs") },
  { id: "q-work", tone: "orange", x: 536, w: 220, title: L("Workers", "Consumidores"), sub: L("read, parse, delete", "lê, processa, apaga") },
  { id: "q-result", tone: "green", x: 806, w: 278, title: L("Outcome", "Resultado"), sub: L("done, or a dead letter", "pronto, ou carta morta") },
]

export const NODES = [
  // Arrival
  {
    id: "qa-file", stage: "q-arrive", opens: "ingestion", x: 16, y: 60, w: 200, h: 96,
    title: L("Log file in S3", "Arquivo no S3"), tech: L("AWSLogs/…/*.json.gz", "AWSLogs/…/*.json.gz"),
    summary: L("Where this map starts: CloudTrail or VPC Flow Logs wrote a compressed file to the log bucket. Its door leads back to the ingestion map.",
      "Onde este mapa começa: o CloudTrail ou o VPC Flow Logs gravou um arquivo comprimido no bucket de logs. A porta dele volta para o mapa de ingestão."),
    practices: L(
      ["Keep the bucket in the log-archive account, with versioning and Object Lock.",
        "Never delete the file after reading it: it is the raw copy you replay from."],
      ["Mantenha o bucket na conta de log-archive, com versionamento e Object Lock.",
        "Nunca apague o arquivo depois de ler: ele é a cópia bruta de onde você reprocessa."]),
    pitfall: L("Moving files to a \"processed/\" prefix after reading: a copy and a delete per file, and a race with the next worker.",
      "Mover arquivos para um prefixo \"processed/\" depois de ler: uma cópia e uma deleção por arquivo, e uma corrida com o próximo worker."),
  },
  {
    id: "qa-event", stage: "q-arrive", x: 16, y: 200, w: 200, h: 96,
    title: L("Notification", "Notificação"), tech: L("ObjectCreated → SQS", "ObjectCreated → SQS"),
    summary: L("S3 sends a small message for every new object: bucket, key, size, etag. That message, not the file, is what the queue holds.",
      "O S3 manda uma mensagem pequena para cada objeto novo: bucket, chave, tamanho, etag. É essa mensagem, não o arquivo, que a fila guarda."),
    practices: L(
      ["Send the notification straight to SQS, or through EventBridge when several teams need it.",
        "Let the queue policy accept messages only from that bucket."],
      ["Mande a notificação direto para a SQS, ou pelo EventBridge quando vários times precisam dela.",
        "Deixe a política da fila aceitar mensagens só daquele bucket."]),
    pitfall: L("Polling the bucket with ListObjects every minute: slow, costly at scale, and files slip between two listings.",
      "Listar o bucket com ListObjects a cada minuto: lento, caro em escala, e arquivos escapam entre duas listagens."),
  },
  {
    id: "qa-filter", stage: "q-arrive", x: 16, y: 340, w: 200, h: 96,
    title: L("Prefix filter", "Filtro de prefixo"), tech: L("AWSLogs/*/CloudTrail/", "AWSLogs/*/CloudTrail/"),
    summary: L("Only the objects the pipeline should read raise a notification: digest files, test uploads and other prefixes stay out.",
      "Só os objetos que a pipeline deve ler geram notificação: arquivos de digest, uploads de teste e outros prefixos ficam de fora."),
    practices: L(
      ["Filter on prefix and suffix (.json.gz) at the bucket, not in the worker.",
        "One queue per log type keeps parsers simple and failures separate."],
      ["Filtre por prefixo e sufixo (.json.gz) no bucket, não no worker.",
        "Uma fila por tipo de log mantém os parsers simples e as falhas separadas."]),
    pitfall: L("A worker that writes its output back into the same bucket and prefix, and triggers itself forever.",
      "Um worker que grava o resultado no mesmo bucket e prefixo, e dispara a si mesmo para sempre."),
  },
  // The queue
  {
    id: "qq-main", stage: "q-queue", x: 266, y: 60, w: 220, h: 110,
    title: L("Main queue", "Fila principal"), tech: L("Standard · keeps 4 days", "Standard · guarda 4 dias"),
    summary: L("Holds each notification until a worker takes it. Messages wait here through a burst or an outage of the workers.",
      "Guarda cada notificação até um worker pegar. As mensagens esperam aqui durante um pico ou uma queda dos workers."),
    practices: L(
      ["Set retention longer than your worst outage (up to 14 days).",
        "Encrypt it with a KMS key and keep it private to the account."],
      ["Configure a retenção maior que a sua pior queda (até 14 dias).",
        "Criptografe com uma chave KMS e mantenha a fila privada da conta."]),
    pitfall: L("Default 4-day retention and a long weekend outage: messages expire, and the files are never read.",
      "Retenção padrão de 4 dias e uma queda num feriado prolongado: as mensagens expiram e os arquivos nunca são lidos."),
  },
  {
    id: "qq-visibility", stage: "q-queue", x: 266, y: 210, w: 220, h: 96,
    title: L("Visibility timeout", "Visibility timeout"), tech: L("6× the function timeout", "6× o timeout da função"),
    summary: L("A message a worker received is hidden from the others for a while. Deleted in time, it is gone; if not, it shows up again for another try.",
      "Uma mensagem que um worker recebeu fica escondida dos outros por um tempo. Apagada a tempo, some; se não, reaparece para nova tentativa."),
    practices: L(
      ["Set it above the slowest file you expect, six times the Lambda timeout.",
        "Extend it from the worker for the rare huge file."],
      ["Configure acima do arquivo mais lento que você espera, seis vezes o timeout da Lambda.",
        "Estenda a partir do worker para o raro arquivo enorme."]),
    pitfall: L("A timeout shorter than the work: the same file is parsed twice, in parallel, and events come out duplicated.",
      "Um timeout menor que o trabalho: o mesmo arquivo é processado duas vezes, em paralelo, e os eventos saem duplicados."),
  },
  {
    id: "qq-poll", stage: "q-queue", x: 266, y: 350, w: 220, h: 96,
    title: L("Long polling", "Long polling"), tech: L("WaitTimeSeconds 20", "WaitTimeSeconds 20"),
    summary: L("Workers ask for messages and wait up to 20 seconds for one to arrive, instead of asking again and again.",
      "Os workers pedem mensagens e esperam até 20 segundos por uma, em vez de perguntar de novo e de novo."),
    practices: L(
      ["Turn it on at the queue: fewer empty calls, lower cost, faster pickup.",
        "With Lambda, the event source mapping does this for you."],
      ["Ligue na fila: menos chamadas vazias, custo menor, coleta mais rápida.",
        "Com Lambda, o event source mapping já faz isso por você."]),
    pitfall: L("Short polling in a tight loop: thousands of empty requests a minute, billed one by one.",
      "Short polling num loop apertado: milhares de requisições vazias por minuto, cobradas uma a uma."),
  },
  // Workers
  {
    id: "qw-lambda", stage: "q-work", x: 536, y: 60, w: 220, h: 110,
    title: L("Lambda parser", "Lambda parser"), tech: L("batch 10 · partial failure", "lote 10 · falha parcial"),
    summary: L("Takes a batch of notifications, downloads each file, parses its records and sends them on. Deletes only the messages it finished.",
      "Pega um lote de notificações, baixa cada arquivo, processa os registros e envia adiante. Apaga só as mensagens que terminou."),
    practices: L(
      ["Report partial batch failures, so one bad file does not send nine good ones back.",
        "Stream the file instead of loading it whole: some are hundreds of MB."],
      ["Reporte falhas parciais do lote, para um arquivo ruim não devolver nove bons.",
        "Leia o arquivo em streaming em vez de carregar inteiro: alguns têm centenas de MB."]),
    pitfall: L("Failing the whole batch for one broken file: the nine good files are read again on every retry.",
      "Falhar o lote inteiro por um arquivo quebrado: os nove arquivos bons são lidos de novo a cada tentativa."),
  },
  {
    id: "qw-scale", stage: "q-work", x: 536, y: 210, w: 220, h: 96,
    title: L("Scale on age", "Escala pela idade"), tech: L("AgeOfOldestMessage", "AgeOfOldestMessage"),
    summary: L("How far behind the pipeline is: the age of the oldest message. Workers scale on it, and so does the alarm.",
      "Quanto a pipeline está atrasada: a idade da mensagem mais antiga. Os workers escalam por ela, e o alarme também."),
    practices: L(
      ["Cap Lambda concurrency so a backlog does not flood the next stage.",
        "With containers, scale the service on queue age, not on CPU."],
      ["Limite a concorrência da Lambda para um atraso não afogar a etapa seguinte.",
        "Com containers, escale o serviço pela idade da fila, não pela CPU."]),
    pitfall: L("Scaling on CPU: the workers look idle while they wait on S3, and the queue grows for hours.",
      "Escalar pela CPU: os workers parecem ociosos enquanto esperam o S3, e a fila cresce por horas."),
  },
  {
    id: "qw-idem", stage: "q-work", x: 536, y: 350, w: 220, h: 96,
    title: L("Idempotent writes", "Escrita idempotente"), tech: L("key: bucket+key+etag", "chave: bucket+key+etag"),
    summary: L("SQS delivers at least once, so a file can be read twice. Writing it twice must not create duplicate events.",
      "A SQS entrega pelo menos uma vez, então um arquivo pode ser lido duas vezes. Gravar duas vezes não pode criar eventos duplicados."),
    practices: L(
      ["Derive each event's id from the file and its position in it.",
        "Record finished files (bucket, key, etag) and skip them on a second delivery."],
      ["Derive o id de cada evento do arquivo e da posição dele no arquivo.",
        "Registre os arquivos concluídos (bucket, chave, etag) e pule na segunda entrega."]),
    pitfall: L("Random event ids: every redelivery doubles the events, and the detections fire twice.",
      "Ids de evento aleatórios: cada reentrega dobra os eventos, e as detecções disparam duas vezes."),
  },
  // Outcome
  {
    id: "qr-ok", stage: "q-result", x: 806, y: 60, w: 278, h: 96,
    title: L("Done: delete it", "Pronto: apaga"), tech: L("DeleteMessage → ETL", "DeleteMessage → ETL"),
    summary: L("The file is parsed and its events are on their way to the ETL. The worker deletes the message and the work item is closed.",
      "O arquivo foi processado e os eventos seguem para o ETL. O worker apaga a mensagem e o item de trabalho fecha."),
    practices: L(
      ["Delete only after the events are safely handed on.",
        "Log the file key with the event count, so a gap can be traced to a file."],
      ["Apague só depois de os eventos estarem entregues com segurança.",
        "Registre a chave do arquivo com a contagem de eventos, para rastrear uma lacuna até o arquivo."]),
    pitfall: L("Deleting on receive, before the work: a crash in the middle loses the file for good.",
      "Apagar ao receber, antes do trabalho: uma queda no meio perde o arquivo para sempre."),
  },
  {
    id: "qr-dlq", stage: "q-result", x: 806, y: 190, w: 278, h: 110,
    title: L("Dead-letter queue", "Dead-letter queue (DLQ)"), tech: L("maxReceiveCount 5 · 14 days", "maxReceiveCount 5 · 14 dias"),
    summary: L("After five failed tries a message moves here instead of blocking the queue or vanishing. The file stays in S3, waiting for a fix.",
      "Depois de cinco tentativas a mensagem vem para cá, em vez de travar a fila ou sumir. O arquivo continua no S3, esperando a correção."),
    practices: L(
      ["Keep DLQ retention at the 14-day maximum.",
        "Look at what is in it: a schema change, a permission, a corrupt file."],
      ["Mantenha a retenção da DLQ no máximo de 14 dias.",
        "Olhe o que tem nela: mudança de schema, permissão, arquivo corrompido."]),
    pitfall: L("A DLQ nobody watches: it fills quietly for weeks while a source looks healthy.",
      "Uma DLQ que ninguém olha: enche em silêncio por semanas enquanto a fonte parece saudável."),
  },
  {
    id: "qr-alarm", stage: "q-result", x: 806, y: 340, w: 278, h: 80,
    title: L("Alarm", "Alarme"), tech: L("DLQ > 0 · age > 15 min", "DLQ > 0 · idade > 15 min"),
    summary: L("Two alarms cover the queue: anything in the DLQ, and the oldest message waiting longer than the pipeline's promise.",
      "Dois alarmes cobrem a fila: qualquer coisa na DLQ, e a mensagem mais antiga esperando mais do que a pipeline promete."),
    practices: L(
      ["Page on a DLQ above zero for security logs; they are evidence.",
        "Link the alarm to the runbook that says how to redrive."],
      ["Acione o plantão com DLQ acima de zero para logs de segurança; eles são evidência.",
        "Ligue o alarme ao runbook que diz como fazer o redrive."]),
    pitfall: L("An alarm on the main queue's length only: a slow, steady leak to the DLQ never trips it.",
      "Um alarme só no tamanho da fila principal: um vazamento lento e constante para a DLQ nunca dispara."),
  },
  {
    id: "qr-redrive", stage: "q-result", x: 806, y: 440, w: 278, h: 64,
    title: L("Redrive", "Redrive"), tech: L("back to the main queue", "de volta à fila principal"),
    summary: L("Once the parser is fixed, the DLQ's messages go back to the main queue and the files are read as if nothing happened.",
      "Corrigido o parser, as mensagens da DLQ voltam para a fila principal e os arquivos são lidos como se nada tivesse acontecido."),
    practices: L(
      ["Redrive with the console or StartMessageMoveTask, at a limited rate.",
        "Check the detections that cover the gap once the events arrive."],
      ["Faça o redrive pelo console ou pelo StartMessageMoveTask, com taxa limitada.",
        "Confira as detecções que cobrem a lacuna quando os eventos chegarem."]),
    pitfall: L("Redriving before the fix: the same messages fail five more times and land back in the DLQ.",
      "Fazer o redrive antes da correção: as mesmas mensagens falham mais cinco vezes e voltam para a DLQ."),
  },
  // Across the queue
  {
    id: "qx-vs", stage: "cross", opens: "stream", x: 16, y: 540, w: 340, h: 70,
    title: L("Queue or stream?", "Fila ou stream?"), tech: L("open the stream map ↘", "abrir o mapa do stream ↘"),
    summary: L("The queue fits because the data is already safe in S3: it only shares the work. Events that exist nowhere else need the stream next door.",
      "A fila serve porque o dado já está seguro no S3: ela só distribui o trabalho. Eventos que não existem em outro lugar precisam do stream ao lado."),
    practices: L(
      ["Queue: work items, one reader each, retries and a DLQ.",
        "Stream: the events themselves, kept for days, many readers, replay."],
      ["Fila: itens de trabalho, um leitor por item, tentativas e DLQ.",
        "Stream: os próprios eventos, guardados por dias, muitos leitores, replay."]),
    pitfall: L("Pushing log events into SQS one by one: no replay, no second reader, and a bill per message.",
      "Empurrar eventos de log na SQS um a um: sem replay, sem segundo leitor, e uma cobrança por mensagem."),
  },
  {
    id: "qx-order", stage: "cross", x: 372, y: 540, w: 340, h: 70,
    title: L("Order and duplicates", "Ordem e duplicatas"), tech: L("at-least-once · no order", "pelo menos uma vez · sem ordem"),
    summary: L("A standard queue may deliver a message twice and out of order. For log files that is fine, as long as the writes are idempotent.",
      "Uma fila standard pode entregar uma mensagem duas vezes e fora de ordem. Para arquivos de log tudo bem, desde que a escrita seja idempotente."),
    practices: L(
      ["Order events by their own timestamp downstream, not by arrival.",
        "Choose FIFO only when order truly matters; it caps throughput."],
      ["Ordene os eventos pelo timestamp deles mais adiante, não pela chegada.",
        "Escolha FIFO só quando a ordem importa mesmo; ela limita a vazão."]),
    pitfall: L("A FIFO queue for log files \"to be safe\": throughput capped, nothing gained.",
      "Uma fila FIFO para arquivos de log \"por garantia\": vazão limitada e nenhum ganho."),
  },
  {
    id: "qx-cost", stage: "cross", x: 728, y: 540, w: 356, h: 70,
    title: L("Cost and limits", "Custo e limites"), tech: L("per request · 256 KB max", "por requisição · até 256 KB"),
    summary: L("SQS bills per request and caps a message at 256 KB. One small message per file keeps both far away.",
      "A SQS cobra por requisição e limita a mensagem a 256 KB. Uma mensagem pequena por arquivo deixa os dois bem longe."),
    practices: L(
      ["Receive and delete in batches of 10.",
        "Long polling removes most empty receives."],
      ["Receba e apague em lotes de 10.",
        "Long polling remove a maior parte dos receives vazios."]),
    pitfall: L("Copying log content into the message body: the 256 KB limit breaks on the first big file.",
      "Copiar o conteúdo do log no corpo da mensagem: o limite de 256 KB quebra no primeiro arquivo grande."),
  },
]

export const EDGES = [
  { from: "qa-file", to: "qa-event" },
  { from: "qa-event", to: "qa-filter" },
  { from: "qa-filter", to: "qq-main" },
  { from: "qq-main", to: "qq-visibility" },
  { from: "qq-main", to: "qw-lambda" },
  { from: "qq-poll", to: "qw-lambda" },
  // A failed try: the message shows up again in the queue after its timeout.
  { from: "qw-lambda", to: "qq-visibility", kind: "route", route: "M536 150 C506 150 516 258 486 258" },
  { from: "qw-lambda", to: "qw-scale" },
  { from: "qw-lambda", to: "qw-idem", route: "M756 140 H776 V398 H756" },
  { from: "qw-lambda", to: "qr-ok" },
  { from: "qw-lambda", to: "qr-dlq", kind: "route" },
  { from: "qr-dlq", to: "qr-alarm" },
  { from: "qr-alarm", to: "qr-redrive" },
  // The way back: after the fix, the dead letters go home.
  { from: "qr-redrive", to: "qq-main", kind: "lake", route: "M806 472 H511 V130 H486" },
]

export const STAGE_INTROS = {
  "q-arrive": L("A source writes a file to S3 and S3 announces it. Only that announcement travels: the file itself stays where it is, safe and replayable.",
    "Uma fonte grava um arquivo no S3 e o S3 avisa. Só o aviso viaja: o arquivo fica onde está, seguro e reprocessável."),
  "q-queue": L("The queue holds work items until someone takes them, and hides a taken item so nobody else takes it too.",
    "A fila guarda os itens de trabalho até alguém pegar, e esconde um item pego para ninguém mais pegar junto."),
  "q-work": L("Workers take a batch, read the files, and must survive reading the same file twice.",
    "Os workers pegam um lote, leem os arquivos, e precisam sobreviver a ler o mesmo arquivo duas vezes."),
  "q-result": L("Every message ends in one of two places: deleted after the work, or in the dead-letter queue with an alarm, until a redrive.",
    "Toda mensagem termina em um de dois lugares: apagada depois do trabalho, ou na dead-letter queue com alarme, até um redrive."),
  cross: L("The choices around the queue: when a stream fits better, what delivery it promises, and what it costs.",
    "As escolhas em volta da fila: quando um stream serve melhor, que entrega ela promete e quanto custa."),
}

export const REFS = {
  "s3-notify": { title: "Amazon S3 Event Notifications", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html" },
  "sqs-visibility": { title: "Amazon SQS visibility timeout", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html" },
  "lambda-sqs": { title: "Using Lambda with Amazon SQS", url: "https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html" },
}

const LINKS = {
  "qa-file": { topics: ["cloud-logging"], tools: ["s3"] },
  "qa-event": { topics: ["streaming"], refs: ["s3-notify"], tools: ["s3"] },
  "qq-main": { topics: ["streaming"], tools: ["sqs", "kms"] },
  "qq-visibility": { refs: ["sqs-visibility"], tools: ["sqs"] },
  "qq-poll": { tools: ["sqs"] },
  "qw-lambda": { refs: ["lambda-sqs"], tools: ["lambda", "ecs"] },
  "qw-scale": { tools: ["cloudwatch"] },
  "qw-idem": { tools: ["dynamodb"] },
  "qr-dlq": { refs: ["sqs-dlq"], tools: ["sqs"] },
  "qr-alarm": { tools: ["cloudwatch"] },
  "qr-redrive": { tools: ["sqs"] },
  "qx-vs": { topics: ["streaming"], tools: ["sqs", "kinesis"] },
  "qx-cost": { tools: ["sqs"] },
}

const WHY = {
  "qq-main": L("Standard, not FIFO: log files have no order to keep (each event carries its own timestamp) and a standard queue has practically no throughput limit. The price is that a message can arrive twice, which the idempotent writes absorb.",
    "Standard, não FIFO: arquivos de log não têm ordem a manter (cada evento traz o próprio timestamp) e uma fila standard praticamente não tem limite de vazão. O preço é que uma mensagem pode chegar duas vezes, e a escrita idempotente absorve isso."),
  "qw-lambda": L("Lambda, because the work comes in bursts (files every few minutes) and scales to zero between them, with SQS polling built in. Containers on ECS pay off when files are huge or the flow never stops; the queue stays the same either way.",
    "Lambda, porque o trabalho vem em rajadas (arquivos a cada poucos minutos) e escala a zero entre elas, com a leitura da SQS embutida. Containers no ECS compensam quando os arquivos são enormes ou o fluxo nunca para; a fila é a mesma nos dois casos."),
  "qr-dlq": L("Without a DLQ a broken file has two bad endings: it is retried forever and keeps workers busy, or it is dropped and nobody knows a file is missing. The DLQ turns the failure into something visible, alarmed and reversible.",
    "Sem DLQ um arquivo quebrado tem dois finais ruins: é tentado para sempre e ocupa os workers, ou é descartado e ninguém sabe que falta um arquivo. A DLQ transforma a falha em algo visível, com alarme e reversível."),
}
for (const n of NODES) if (WHY[n.id]) n.why = WHY[n.id]

withLinks(NODES, LINKS)

export const QUEUE = makeMap({
  id: "queue", VIEW, STAGES, NODES, EDGES, STAGE_INTROS, REFS,
  zoomHeight: 506, cross: { y: 516, h: 114 },
  divider: 516,
})
