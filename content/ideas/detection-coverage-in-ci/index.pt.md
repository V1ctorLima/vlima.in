---
title: "Cobertura de detecção que dá para provar"
date: "2026-12-17"
updated: "2026-12-17"
slug: "detection-coverage-in-ci"
description: "Um mapa de cobertura do ATT&CK construído a partir dos resultados de emulação no CI, não de tags que alguém digitou numa regra."
status: idea
area: purple
order: 6
tags: [purple-team, detection-as-code, mitre-attack]
---

## Por quê

A maioria dos mapas de cobertura pinta uma técnica de verde porque existe uma regra marcada com ela. Isso diz o que alguém pretendia, não o que dispara. Se cada técnica do mapa precisasse passar num teste de emulação no CI, o mapa passaria a significar alguma coisa.

## O que eu construiria

1. Ligar a técnica do [ATT&CK](https://attack.mitre.org/) de cada regra a pelo menos uma emulação que deveria dispará-la.
2. Rodar as emulações contra um workspace de teste no CI e registrar passou ou falhou por técnica.
3. Gerar o mapa de cobertura a partir desses resultados, com uma data em cada célula.
4. Quebrar o build quando uma técnica que passava deixa de passar.

## O que ainda não sei

- Como manter a emulação no CI rápida o bastante para rodar em todo pull request.
- Se vale contar cobertura parcial, e como mostrá-la com honestidade.
