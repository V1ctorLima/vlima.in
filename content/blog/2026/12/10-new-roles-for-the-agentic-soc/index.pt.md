---
title: "Papéis novos para o SOC agêntico"
date: "2026-12-10"
slug: "new-roles-for-the-agentic-soc"
description: "Quando um agente dá a primeira olhada em cada alerta, o trabalho não desaparece. Ele muda de lugar. Veja quem é dono do quê."
tags: [agentic-triage, soc, career]
illustration: orbit
cover: "./cover.pt.svg"
coverAlt: "Uma luminária azul lendo um alerta no centro de uma mesa, com quatro carimbos amarelos em volta, cada um com suas ferramentas: pastas, um painel, uma pilha de vereditos e uma balança"
featuredImage: "./card.webp"
---

import roles from "./figure-1-roles.pt.svg"

A pergunta de sempre sobre agentes no SOC é "de quantos analistas vamos precisar?". É a primeira pergunta errada. Quando um agente dá a primeira olhada em cada alerta, o trabalho não some; ele muda de forma. Alguém precisa decidir o que o agente vê, o que ele pode fazer, se os vereditos dele estão certos e se continuam certos. Isso são funções, e se ninguém for dono delas, o sistema apodrece em silêncio.

Esta é a divisão de responsabilidades que tenho achado útil. Os títulos importam menos do que quem é dono de cada parte.

<Figure src={roles} n={1} alt="Quatro papéis humanos em volta de um agente de triagem e o que circula entre eles" caption="Quatro papéis em volta de um agente. As setas tracejadas são o feedback que mantém o sistema honesto." />

## Engenheiro de detecção: o que dispara, e por quê

O trabalho do engenheiro de detecção fica mais importante, não menos. Um agente amplifica o que recebe: uma regra ruidosa vira uma regra ruidosa com um parágrafo confiante anexado.

O que muda é o contrato. Uma detecção agora sai com uma **intenção** que o agente consegue usar: o que a regra procura, como é o comportamento benigno, quais campos importam e o que uma boa investigação confere primeiro. Na prática é uma seção de runbook escrita para dois leitores, uma pessoa e um agente.

**É dono de:** qualidade das detecções, intenção das regras, o sinal de "regras ruidosas" que volta de quem revisa.

## Engenheiro de agentes: ferramentas, contexto e comportamento

Este é o papel realmente novo. O engenheiro de agentes constrói e mantém o que o agente consegue fazer: as funções de ferramenta e os limites delas, o contexto que ele busca, as instruções que segue, os limites de passos e de custo, e a saída estruturada que produz.

É um papel de engenharia, não de escrever prompts. A maior parte do trabalho é software: interfaces tipadas de ferramentas, busca de contexto, logs, permissões e testes. Prompts são uma parte pequena, versionados e revisados como código.

**É dono de:** capacidades do agente, permissões, custo, e correção das regressões que a avaliação encontra.

## Analista revisor: julgamento e responsabilidade pela decisão

O analista deixa de dar cada primeira olhada e passa a revisar vereditos e tratar o que o agente entrega: os casos de alto impacto, de baixa confiança e os realmente novos. É um trabalho mais interessante, e também onde o julgamento mais importa.

Um bom revisor faz duas coisas com cada veredito: decide e **rotula**. Aprovar é um rótulo. Corrigir, com uma linha de motivo, é um rótulo melhor. Esses rótulos são a matéria-prima de todo o resto do ciclo.

**É dono de:** decisões finais nos alertas encaminhados, correções, e apontar as regras que fazem todo mundo perder tempo.

## Dono da avaliação: continua certo?

Alguém precisa ser dono da pergunta que ninguém faz até algo dar errado. O dono da avaliação cuida do conjunto de casos rotulados, roda esse conjunto contra cada mudança no agente, no modelo ou nas detecções, e acompanha a concordância com os revisores ao longo do tempo.

Num time pequeno isso é um chapéu, não uma vaga: muitas vezes o engenheiro de agentes ou um analista sênior o usa. O que importa é ter um nome ao lado e um ritmo regular.

**É dono de:** o conjunto de avaliação, os relatórios de regressão, e a evidência para mover a linha do fechamento automático.

## Quem faz o quê

| Atividade | Eng. de detecção | Eng. de agentes | Analista | Dono da avaliação |
|---|---|---|---|---|
| Escrever e ajustar uma regra | **Dono** | consultado | informa | informa |
| Adicionar uma ferramenta ou fonte de dados | consultado | **Dono** | informa | consultado |
| Decidir sobre um alerta encaminhado | | | **Dono** | |
| Corrigir um veredito | | informado | **Dono** | usa a correção |
| Mudar prompts ou modelo | | **Dono** | | precisa passar na avaliação |
| Mover o limite de fechamento automático | consultado | consultado | consultado | **Dono** da evidência |

## O que isso significa para carreiras

- **Analistas** que aprendem a ler e contestar a evidência de um agente, e a escrever boas correções, viram as pessoas de quem o sistema depende. Habilidade de investigação vira habilidade de revisão.
- **Engenheiros de detecção** que descrevem a intenção com clareza, para pessoas e máquinas, tiram muito mais de cada regra.
- **Engenheiros** que entendem tanto de segurança quanto de como agentes falham são raros. O papel de engenheiro de agentes é um caminho real para quem gosta mais de construir sistemas do que de trabalhar filas.

O agente muda quem dá a primeira olhada. Ele não muda quem responde pelo resultado. Escreva quem é dono de cada parte do ciclo antes de ligar o agente, não depois do primeiro fechamento automático errado.

Para o sistema em volta do qual esses papéis trabalham, veja [Anatomia de um pipeline de triagem com agentes](/pt/blog/anatomy-of-an-agentic-triage-pipeline/).
