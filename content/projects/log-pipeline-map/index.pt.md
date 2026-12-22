---
title: "Mapas de operações de segurança"
date: "2026-12-19"
updated: "2026-12-21"
slug: "log-pipeline-map"
description: "Cheat sheets interativos de operações de segurança, navegáveis com zoom: uma pipeline de ingestão de logs na AWS, depois engenharia de detecção e threat hunting, triagem de alertas e resposta a incidentes, com as ferramentas de cada parte."
cover: "./cover.pt.svg"
coverAlt: "Um mapa de papel dobrado em quatro painéis com caixas ligadas, um alfinete amarelo em cada um e uma lupa aproximando um deles"
highlight: large
screenshot: "./screenshot.pt.webp"
screenshotAlt: "O mapa de ingestão de logs: fontes, coleta, mensageria, processamento, armazenamento e entrega, ligados por setas"
status: building
kind: security
repo: "https://github.com/V1ctorLima/vlima.in"
demo: "/log-pipeline/"
demoLabel: "Abrir os mapas"
posts: []
ideas: []
order: 1
tags: [logging, data-pipeline, aws, siem, detection-engineering, threat-hunting, incident-response]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

Uma referência de como os logs de segurança deveriam viajar, desenhada como [um mapa interativo](/pt/log-pipeline/). Cada caixa é uma parte da pipeline: onde os eventos nascem, como são coletados (enviados por agentes e webhooks, ou lidos do S3 e de APIs de fornecedores), o stream e a fila que fazem o buffer, o ETL que parseia, normaliza em OCSF, limpa, filtra e enriquece, os índices e o data lake onde eles chegam, e o controle de acesso na frente de toda leitura.

<Figure src={overview} n={1} alt="Pipeline de logs em resumo: fontes enviadas ou lidas para stream e fila, ETL para OCSF, índices e data lake atrás de RBAC, e então a busca" caption="O mapa de ingestão em resumo. A página ao vivo abre cada caixa." />

O mapa ocupa a tela inteira. Percorra etapa por etapa e ele dá zoom em cada uma; passe o mouse ou clique numa caixa para ver o que ela faz, as boas práticas, o erro clássico e o que eu já escrevi sobre ela neste blog. Siga uma fonte para acender o caminho dos logs dela, escolha um papel para ver quais índices ele lê, ou siga um login no console do CloudTrail até a entrega para a detecção.

Cada caixa é um cartão com a etapa, o logo da ferramenta que costuma fazer aquele papel e as outras ferramentas, e uma barra de roteiro embaixo do mapa conta para que serve cada etapa enquanto a câmera vai até ela. Duas caixas têm uma porta para um mapa próprio: dentro da fila, uma mensagem "este arquivo está pronto" vai da notificação do S3 até um worker, e termina apagada ou na dead-letter queue até um redrive; dentro do stream, os eventos são divididos em shards por uma chave, guardados por dias e lidos por vários consumidores, com replay. A caixa Mapa de detecção, no fim do mapa de ingestão, abre o próximo: pattern matching, correlação, anomalias e match de threat intel, risco por usuário e host, ajuste, um formato único de saída para a triagem e uma faixa de threat hunting cujos achados viram regras. Triagem e resposta vêm em seguida, cada uma com o próprio mapa.

Cada caixa mostra as ferramentas que costumam fazer aquele papel, com um selo e um link: serviços da AWS, projetos open source e produtos comerciais lado a lado. São exemplos, não recomendações.

## O que cobre

- **Coleta.** Push com agentes e HTTP, pull do S3 com notificações de evento e de APIs com checkpoints.
- **Mensageria.** Um stream entre a coleta e o processamento, uma fila com dead-letter queue, e replay, cada um com um mapa de dentro: visibility timeout, falhas parciais de lote, escrita idempotente, redrive; chaves de partição, shards quentes, retenção, checkpoints e fan-out.
- **ETL.** Parsing, normalização num schema único, limpeza e mascaramento, filtros que roteiam em vez de apagar, e enriquecimento com o contexto interno.
- **Armazenamento e acesso.** Um índice por domínio com leitores próprios, um data lake bruto e um curado, e RBAC até o nível de documento e de campo.
- **Busca federada.** Consultar o lake onde ele está, com o mesmo schema dos índices.
- **Watchers.** Contratos de log conferidos contra o tráfego real, alertas de fonte silenciosa e saúde da pipeline.
- **Detecção.** Regras de pattern match, correlação, anomalia e threat intel; risk-based alerting; supressão; findings em OCSF; threat hunting; detection as code, testes com emulação, cobertura ATT&CK e métricas.
- **Triagem.** Uma fila só para findings e reportes, alertas agrupados em casos e enriquecidos, perguntar ao usuário, triagem agêntica com revisão do analista, severidade, e fechar com motivo ou escalar.
- **Resposta a incidentes.** Comando do incidente, evidências, escopo e timeline, contenção, erradicação, recuperação e a revisão pós-incidente, com atualizações, notificação legal e compartilhamento de inteligência pelo caminho.
- **O alvo.** Como é uma operação madura ao longo dos mapas, os modelos de maturidade para se medir, repositórios de detection as code para aprender e as listas awesome de onde a página tirou ideias.

## Status

Em construção, aberto: os mapas de ingestão, fila, stream, detecção, triagem e resposta a incidentes já estão no ar. Cada caixa está ligada a tags do blog: quando sair um post sobre enrichment ou normalização, ele aparece na caixa sozinho. Cresce com caixas novas, fontes novas e práticas melhores conforme aparecerem. É um desenho de referência, não o ambiente de uma empresa; os serviços da AWS são um jeito comum de montar cada parte.
