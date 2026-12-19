---
title: "Mapa de ingestão de logs"
date: "2026-12-19"
updated: "2026-12-19"
slug: "log-pipeline-map"
description: "Um cheat sheet interativo de uma pipeline de logs de segurança na AWS, da coleta por push e leitura no S3, passando por stream, ETL para OCSF e índices com RBAC, até o data lake e a busca federada."
cover: "./cover.pt.svg"
coverAlt: "Pipeline de logs em resumo: fontes enviadas ou lidas para stream e fila, ETL para OCSF, índices e data lake atrás de RBAC, e então a busca"
status: released
kind: security
repo: "https://github.com/V1ctorLima/vlima.in"
demo: "/log-pipeline/"
posts: []
ideas: []
order: 2
tags: [logging, data-pipeline, aws, siem]
---

## O que é

Uma referência de como os logs de segurança deveriam viajar, desenhada como [um mapa interativo](/pt/log-pipeline/). Cada caixa é uma parte da pipeline: onde os eventos nascem, como são coletados (enviados por agentes e webhooks, ou lidos do S3 e de APIs de fornecedores), o stream e a fila que fazem o buffer, o ETL que parseia, normaliza em OCSF, limpa, filtra e enriquece, os índices e o data lake onde eles chegam, e o controle de acesso na frente de toda leitura.

O mapa ocupa a tela inteira. Percorra etapa por etapa e ele dá zoom em cada uma; passe o mouse ou clique numa caixa para ver o que ela faz, as boas práticas, o erro clássico e o que eu já escrevi sobre ela neste blog. Siga uma fonte para acender o caminho dos logs dela, escolha um papel para ver quais índices ele lê, ou siga um login no console do CloudTrail até a entrega para a detecção.

É o primeiro de vários mapas. Engenharia de detecção e triagem vêm em seguida, cada uma com o próprio desenho, e as caixas de entrega no fim deste são onde eles vão se conectar.

## O que cobre

- **Coleta.** Push com agentes e HTTP, pull do S3 com notificações de evento e de APIs com checkpoints.
- **Mensageria.** Um stream entre a coleta e o processamento, uma fila com dead-letter queue, e replay.
- **ETL.** Parsing, normalização num schema único, limpeza e mascaramento, filtros que roteiam em vez de apagar, e enriquecimento com o contexto interno.
- **Armazenamento e acesso.** Um índice por domínio com leitores próprios, um data lake bruto e um curado, e RBAC até o nível de documento e de campo.
- **Busca federada.** Consultar o lake onde ele está, com o mesmo schema dos índices.
- **Watchers.** Contratos de log conferidos contra o tráfego real, alertas de fonte silenciosa e saúde da pipeline.

## Status

Publicado como primeira versão, e feito para crescer. Cada caixa está ligada a tags do blog: quando sair um post sobre enrichment ou normalização, ele aparece na caixa sozinho. Cresce com caixas novas, fontes novas e práticas melhores conforme aparecerem. É um desenho de referência, não o ambiente de uma empresa; os serviços da AWS são um jeito comum de montar cada parte.
