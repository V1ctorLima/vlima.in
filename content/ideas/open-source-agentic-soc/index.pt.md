---
title: "Um SOC open source com triagem por agentes embutida"
date: "2026-12-17"
updated: "2026-12-17"
slug: "open-source-agentic-soc"
description: "Um SOC pequeno, fácil de rodar em casa, em que cada alerta recebe uma primeira olhada de um agente com ferramentas somente leitura e cada veredito vai para uma pessoa que responde por ele."
status: exploring
area: defense
order: 1
tags: [agentic-triage, detection-as-code, open-source]
---

## Por quê

Quase tudo que escrevo aqui descreve uma arquitetura: detecção como código, um roteador, um agente de triagem com ferramentas somente leitura, uma etapa de revisão. Descrever não é o mesmo que rodar. Quero uma versão que qualquer pessoa consiga subir num notebook, apontar para logs de exemplo e ver funcionando de ponta a ponta.

## O que eu construiria

| Parte | O que faz | Ponto de partida |
|---|---|---|
| Detecções | Regras no git, testadas no CI | Regras [Sigma](https://github.com/SigmaHQ/sigma) com logs de teste |
| Roteador | Deduplica, enriquece, aplica regras fixas | Agrupamento com MinHash do [post sobre similaridade](/pt/blog/finding-duplicate-alerts-with-minhash/) |
| Agente de triagem | Investiga um alerta com consultas somente leitura | Poucas ferramentas: buscar logs, consultar ativo, consultar usuário |
| Revisão | Encaminha por impacto e confiança | A matriz 2×2 do [post sobre a anatomia](/pt/blog/anatomy-of-an-agentic-triage-pipeline/) |
| Avaliação | Compara vereditos com casos rotulados | Um dataset sintético de ataques com respostas conhecidas |

O primeiro marco é chato de propósito: uma fonte de log, cinco regras, um agente e um relatório que diz com que frequência o agente concordou com o rótulo.

```yaml title="triage.yaml" {4-6}
agent:
  model: any            # traga o seu; o ponto é o harness
  max_steps: 12
  tools: [search_logs, asset_lookup, user_lookup]
  write_access: false   # o agente nunca age, ele recomenda
  verdicts: [malicious, benign, needs_human]
```

## O que ainda não sei

- Qual stack aberta de logs é leve o bastante para rodar num notebook e ainda parecer real.
- Como publicar um conjunto de avaliação rotulado que seja honesto sobre o que não cobre.
- Se o harness deve ser agnóstico de modelo desde o início, ou se escolho um modelo e mantenho simples.
