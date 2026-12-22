---
title: "Atlas de ataques à cadeia de suprimentos"
date: "2026-12-17"
updated: "2026-12-20"
slug: "supply-chain-atlas"
description: "Centenas de ataques públicos à cadeia de suprimentos de software, cada um escrito como uma cadeia de passos, em notebooks que você pode rodar de novo."
cover: "./cover.pt.svg"
coverAlt: "Três fileiras de caixas lacradas unidas por correntes; a caixa do meio de cada fileira é azul e a última tem um selo vermelho"
highlight: medium
status: planned
kind: security
repoPrivate: true
posts: []
ideas: [supply-chain-attack-atlas]
order: 2
tags: [research, supply-chain, threat-hunting]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

O projeto por trás da [ideia do atlas de ataques à cadeia de suprimentos](/pt/ideas/supply-chain-attack-atlas/): um dataset de incidentes públicos e relatos de pacotes maliciosos, normalizados nos mesmos campos e mapeados no MITRE ATT&CK, com notebooks que procuram os padrões que uma detecção conseguiria pegar.

<Figure src={overview} n={1} alt="Fontes viram cadeias de passos do ATT&CK, e os padrões em comum apontam onde detectar" caption="Ataques escritos como cadeias de passos podem ser comparados, e o que têm em comum aponta para uma detecção." />

## Status

Planejado, com uma primeira versão num repositório privado. O trabalho volta depois dos mapas de operações de segurança, e ele abre, junto com um texto neste blog, quando o dataset estiver limpo o bastante para ser útil a outra pessoa.
