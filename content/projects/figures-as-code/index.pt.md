---
title: "Figuras como código"
date: "2026-12-17"
updated: "2026-12-17"
slug: "figures-as-code"
description: "Um kit pequeno em Python, só com a biblioteca padrão, que desenha todo gráfico e diagrama deste site em SVG, em inglês e português, com um estilo único."
cover: "./cover.pt.svg"
coverAlt: "Uma página escura de código entra numa máquina branca, e o mesmo gráfico de barras sai duas vezes, em duas folhas"
status: released
kind: tooling
repo: "https://github.com/V1ctorLima/vlima.in/tree/main/scripts/figures"
posts: [detection-as-code-from-scratch]
ideas: []
order: 4
tags: [python, svg, writing]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

O `figkit.py` guarda a paleta, a tipografia e as peças básicas (caixas, setas, barras, eixos), e o `build.py` descreve cada figura uma vez, com as duas línguas lado a lado. Rodar o script regera todas as figuras, então mudar uma cor ou corrigir um erro de digitação é um commit só.

<Figure src={overview} n={1} alt="Uma figura descrita uma vez no build.py passa pelo figkit e sai como SVG em inglês e em português" caption="Uma figura é descrita uma vez e desenhada nos dois idiomas." />

## Por que pode te servir

A maioria dos blogs técnicos mistura prints, slides exportados e diagramas feitos à mão. Manter as figuras em código deixa elas revisáveis num pull request, comparáveis num diff e fáceis de traduzir. Não tem nada de segurança, e isso também é parte da graça.

## Status

Publicado dentro do repositório deste site. Pode virar um pacote pequeno se mais alguém quiser usar.
