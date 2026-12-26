---
title: "Atlas de ataques à cadeia de suprimentos"
date: "2026-12-17"
updated: "2026-12-23"
slug: "supply-chain-atlas"
description: "Ataques públicos à cadeia de suprimentos de software escritos como cadeias de passos, com o log que mostraria cada um, em uma página interativa."
cover: "./cover.pt.svg"
coverAlt: "Três fileiras de caixas lacradas unidas por correntes; a caixa do meio de cada fileira é azul e a última tem um selo vermelho"
highlight: medium
status: building
kind: security
repoPrivate: true
demo: "/supply-chain-atlas/"
posts: []
ideas: [supply-chain-attack-atlas]
order: 2
tags: [research, supply-chain, threat-hunting]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

O projeto por trás da [ideia do atlas de ataques à cadeia de suprimentos](/pt/ideas/supply-chain-attack-atlas/): um dataset de incidentes públicos e relatos de pacotes maliciosos, normalizados nos mesmos campos e mapeados no MITRE ATT&CK, com notebooks que procuram os padrões que uma detecção conseguiria pegar.

<Figure src={overview} n={1} alt="Fontes viram cadeias de passos do ATT&CK, e os padrões em comum apontam onde detectar" caption="Ataques escritos como cadeias de passos podem ser comparados, e o que têm em comum aponta para uma detecção." />

## A página

[O atlas interativo](/pt/supply-chain-atlas/) tem 31 ataques de 2024 a 2026. Você diz quais logs guarda, ele mostra quais ataques deixariam rastro neles e a partir de qual passo, e dá para percorrer qualquer ataque da porta de entrada ao impacto. Os passos vêm de fontes públicas, listadas em cada ataque. Qual log mostraria cada passo é uma leitura minha.

## Status

Em construção. O dataset tem 112 incidentes: 31 escritos como cadeias completas e 81 importados do catálogo do CNCF, à espera do mesmo tratamento. Ele vive em um repositório privado e abre, junto com um texto neste blog, quando estiver limpo o bastante para ser útil a outra pessoa.
