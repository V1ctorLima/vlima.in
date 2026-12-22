---
title: "Por que escrevo sobre o SOC agêntico"
date: "2026-12-02"
slug: "why-the-agentic-soc"
description: "Agentes estão chegando às operações de segurança mais rápido do que as práticas em volta deles. Este blog é o meu caderno para construir essa parte direito."
tags: [agentic-triage, architecture, soc]
illustration: network
cover: "./cover.pt.svg"
coverAlt: "Um caderno aberto numa bancada, cercado por uma máquina de regras, uma lupa sobre cartões soltos, uma luminária azul lendo um cartão e um carimbo amarelo"
featuredImage: "./card.webp"
---

import map from "./figure-1-map.pt.svg"

Operações de segurança estão passando pela maior mudança desde o SIEM. Um agente hoje consegue ler um alerta, consultar cinco sistemas, comparar o resultado com os casos do mês passado e escrever um veredito com evidências em menos de um minuto. Essa parte já não é a difícil.

A parte difícil é tudo em volta: quais alertas um agente deve ver, o que ele pode tocar, quem confere o trabalho dele, como saber se ele continua certo no mês que vem, e o que acontece com as pessoas cujo trabalho era dar a primeira olhada. Quase tudo que se publica sobre isso vem de fornecedores. Quero escrever sobre o assunto do lado da engenharia.

<Figure src={map} n={1} alt="Mapa dos temas do blog em volta do SOC agêntico" caption="Detecção como código e threat hunting alimentam o sistema; agentes e analistas dividem o trabalho dentro dele." />

## O que você vai encontrar aqui

**Triagem com agentes.** Como desenhar um pipeline de triagem em que um agente faz a investigação e uma pessoa é dona da decisão. Arquitetura, roteamento, avaliação, modos de falha e os papéis novos que surgem em volta.

**Detecção como código.** Detecções são software e merecem as mesmas ferramentas: controle de versão, testes, revisão, CI e métricas. Um agente só é tão bom quanto os alertas que recebe.

**Threat hunting e detecção.** De onde vêm as boas detecções: hipóteses, caçadas, e o caminho de "isso parece estranho" até uma regra que dispara da próxima vez.

**Engenharia e arquitetura.** As partes por baixo: pipelines de dados, bases de contexto, desenho de ferramentas, custo, e os trade-offs entre eles. Às vezes com um pouco de matemática, como em [agrupar alertas duplicados com MinHash](/pt/blog/finding-duplicate-alerts-with-minhash/).

## Como eu escrevo

- **A partir da prática, no nível de padrões.** Trabalho com esses sistemas no dia a dia. Nunca vou citar um empregador nem descrever projetos internos; vou descrever os formatos que funcionam e os que não funcionam.
- **Com figuras.** Todo artigo tem diagramas ou gráficos no mesmo estilo, desenhados a partir de código. Quando meço alguma coisa, os dados são sintéticos e o script está no [repositório do blog](https://github.com/V1ctorLima/vlima.in).
- **Curto quando dá, longo quando precisa.** Notas de campo para uma ideia, textos longos quando o tema precisa do argumento inteiro.

## Por onde começar

1. [Anatomia de um pipeline de triagem com agentes](/pt/blog/anatomy-of-an-agentic-triage-pipeline/): a arquitetura de referência em que os outros artigos se apoiam.
2. [Papéis novos para o SOC agêntico](/pt/blog/new-roles-for-the-agentic-soc/): quem é dono do quê quando um agente dá a primeira olhada.
3. [Detecção como código do zero](/pt/blog/detection-as-code-from-scratch/): o pipeline que alimenta tudo.

Se você está construindo algo parecido, quero saber o que está funcionando para você. Estou no [LinkedIn](https://www.linkedin.com/in/victorlimasec/) e no [GitHub](https://github.com/V1ctorLima), e os artigos novos saem no [feed RSS](/rss.xml).
