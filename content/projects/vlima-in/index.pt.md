---
title: "Este site, em público"
date: "2026-12-17"
updated: "2026-12-17"
slug: "vlima-in"
description: "O blog que você está lendo: Gatsby, MDX, figuras geradas como código, inglês e português, servido por Nginx em Docker e publicado com um merge na main."
cover: "./cover.pt.svg"
coverAlt: "Duas folhas de papel em dois idiomas passam numa esteira por quatro portais brancos e aparecem na tela de um computador"
status: released
kind: web
repo: "https://github.com/V1ctorLima/vlima.in"
posts: [why-the-agentic-soc]
ideas: []
order: 1
tags: [gatsby, open-source, writing]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

O código do vlima.in, publicado como está. Todo post, figura e página vive no repositório, e um pull request é o único caminho para algo chegar ao servidor.

<Figure src={overview} n={1} alt="Pipeline: um post nas duas línguas passa por checagens de conteúdo, lint, contrato e site gerado, e então vai ao ar no merge" caption="Quatro tipos de checagem ficam entre uma mudança e o site no ar." />

## O que vale copiar

- **Bilíngue por regra.** Inglês na raiz, português em `/pt/`, e checagens que quebram o build quando falta o par de uma página, post ou figura.
- **Checagens como contratos.** Lint de conteúdo, ESLint, testes unitários e de contrato, e um teste funcional sobre o site gerado rodam em todo pull request.
- **Figuras como código.** Todo gráfico é um SVG gerado por um script Python, nas duas línguas.

## Status

Publicado, e mudando toda semana.
